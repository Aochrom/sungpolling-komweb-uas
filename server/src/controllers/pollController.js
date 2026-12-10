import crypto from 'crypto';
import pool from '../config/db.js';

const ACCESS_CODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ACCESS_CODE_LENGTH = 6;

function generateAccessCode() {
  let code = '';
  for (let i = 0; i < ACCESS_CODE_LENGTH; i += 1) {
    const randomIndex = crypto.randomInt(0, ACCESS_CODE_CHARS.length);
    code += ACCESS_CODE_CHARS[randomIndex];
  }
  return code;
}

function generateSecretToken() {
  return crypto.randomBytes(32).toString('hex');
}

export async function createPoll(req, res, next) {
  const { question, options } = req.body;

  if (typeof question !== 'string' || question.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Pertanyaan polling tidak boleh kosong.',
    });
  }

  if (!Array.isArray(options)) {
    return res.status(400).json({
      success: false,
      message: 'Opsi jawaban harus berupa array.',
    });
  }

  const sanitizedOptions = options
    .filter((opt) => typeof opt === 'string')
    .map((opt) => opt.trim())
    .filter((opt) => opt.length > 0);

  if (sanitizedOptions.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Polling harus memiliki minimal 2 opsi jawaban yang valid.',
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    let accessCode = generateAccessCode();
    let isUniqueCode = false;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const existing = await client.query(
        'SELECT id FROM polls WHERE access_code = $1',
        [accessCode]
      );
      if (existing.rowCount === 0) {
        isUniqueCode = true;
        break;
      }
      accessCode = generateAccessCode();
    }

    if (!isUniqueCode) {
      throw new Error('Gagal menghasilkan access code unik. Silakan coba lagi.');
    }

    const secretToken = generateSecretToken();

    const pollResult = await client.query(
      `INSERT INTO polls (question, access_code, secret_token)
       VALUES ($1, $2, $3)
       RETURNING id, question, access_code, secret_token, is_open, created_at`,
      [question.trim(), accessCode, secretToken]
    );

    const poll = pollResult.rows[0];
    const insertedOptions = [];

    for (let i = 0; i < sanitizedOptions.length; i += 1) {
      const optionResult = await client.query(
        `INSERT INTO options (poll_id, option_text, position)
         VALUES ($1, $2, $3)
         RETURNING id, option_text, position`,
        [poll.id, sanitizedOptions[i], i + 1]
      );
      insertedOptions.push({
        id: optionResult.rows[0].id,
        text: optionResult.rows[0].option_text,
        position: optionResult.rows[0].position,
        voteCount: 0,
      });
    }

    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: 'Polling berhasil dibuat.',
      data: {
        id: poll.id,
        question: poll.question,
        accessCode: poll.access_code,
        secretToken: poll.secret_token,
        isOpen: poll.is_open,
        createdAt: poll.created_at,
        options: insertedOptions,
      },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
}

export async function getPollByAccessCode(req, res, next) {
  try {
    const accessCode = req.params.accessCode?.trim().toUpperCase();

    const pollResult = await pool.query(
      `SELECT id, question, access_code, is_open, created_at
       FROM polls
       WHERE access_code = $1`,
      [accessCode]
    );

    if (pollResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Polling tidak ditemukan.',
      });
    }

    const poll = pollResult.rows[0];

    const optionsResult = await pool.query(
      `SELECT o.id, o.option_text, o.position, COUNT(v.id)::int AS vote_count
       FROM options o
       LEFT JOIN votes v ON v.option_id = o.id
       WHERE o.poll_id = $1
       GROUP BY o.id
       ORDER BY o.position ASC, o.created_at ASC`,
      [poll.id]
    );

    const voteCheckResult = await pool.query(
      `SELECT option_id
       FROM votes
       WHERE poll_id = $1 AND voter_session_hash = $2
       LIMIT 1`,
      [poll.id, req.voterSessionHash]
    );

    const hasVoted = voteCheckResult.rowCount > 0;
    const votedOptionId = hasVoted ? voteCheckResult.rows[0].option_id : null;
    const totalVotes = optionsResult.rows.reduce(
      (sum, row) => sum + row.vote_count,
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        id: poll.id,
        question: poll.question,
        accessCode: poll.access_code,
        isOpen: poll.is_open,
        hasVoted,
        votedOptionId,
        totalVotes,
        createdAt: poll.created_at,
        options: optionsResult.rows.map((row) => ({
          id: row.id,
          text: row.option_text,
          position: row.position,
          voteCount: row.vote_count,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPollManageBySecretToken(req, res, next) {
  try {
    const secretToken = req.params.secretToken?.trim();

    const pollResult = await pool.query(
      `SELECT id, question, access_code, secret_token, is_open, created_at
       FROM polls
       WHERE secret_token = $1`,
      [secretToken]
    );

    if (pollResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Polling tidak ditemukan atau secret token tidak valid.',
      });
    }

    const poll = pollResult.rows[0];

    const optionsResult = await pool.query(
      `SELECT o.id, o.option_text, o.position, COUNT(v.id)::int AS vote_count
       FROM options o
       LEFT JOIN votes v ON v.option_id = o.id
       WHERE o.poll_id = $1
       GROUP BY o.id
       ORDER BY o.position ASC, o.created_at ASC`,
      [poll.id]
    );

    const totalVotes = optionsResult.rows.reduce(
      (sum, row) => sum + row.vote_count,
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        id: poll.id,
        question: poll.question,
        accessCode: poll.access_code,
        secretToken: poll.secret_token,
        isOpen: poll.is_open,
        totalVotes,
        createdAt: poll.created_at,
        options: optionsResult.rows.map((row) => {
          const percentage =
            totalVotes > 0
              ? Number(((row.vote_count / totalVotes) * 100).toFixed(2))
              : 0;
          return {
            id: row.id,
            text: row.option_text,
            position: row.position,
            voteCount: row.vote_count,
            percentage,
          };
        }),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updatePollStatus(req, res, next) {
  try {
    const secretToken = req.params.secretToken?.trim();
    const { is_open: isOpenSnake, isOpen: isOpenCamel } = req.body;
    const isOpen =
      typeof isOpenCamel === 'boolean' ? isOpenCamel : isOpenSnake;

    if (typeof isOpen !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Field isOpen (boolean) wajib diisi.',
      });
    }

    const updateResult = await pool.query(
      `UPDATE polls
       SET is_open = $1
       WHERE secret_token = $2
       RETURNING id, question, access_code, is_open, created_at`,
      [isOpen, secretToken]
    );

    if (updateResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Polling tidak ditemukan atau secret token tidak valid.',
      });
    }

    const updatedPoll = updateResult.rows[0];

    return res.status(200).json({
      success: true,
      message: updatedPoll.is_open
        ? 'Polling berhasil dibuka.'
        : 'Polling berhasil ditutup.',
      data: {
        id: updatedPoll.id,
        question: updatedPoll.question,
        accessCode: updatedPoll.access_code,
        isOpen: updatedPoll.is_open,
        createdAt: updatedPoll.created_at,
      },
    });
  } catch (err) {
    return next(err);
  }
}