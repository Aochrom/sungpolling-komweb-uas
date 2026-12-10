import pool from '../config/db.js';
import { hashVoterSid } from '../middlewares/cookieSession.js';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function submitVote(req, res, next) {
  try {
    const accessCode = req.params.accessCode?.trim().toUpperCase();
    const { optionId } = req.body;

    if (!optionId || typeof optionId !== 'string' || !UUID_REGEX.test(optionId)) {
      return res.status(400).json({
        success: false,
        message: 'optionId tidak valid atau tidak disertakan.',
      });
    }

    const pollResult = await pool.query(
      `SELECT id, is_open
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

    if (poll.is_open !== true) {
      return res.status(403).json({
        success: false,
        message: 'Polling sudah ditutup dan tidak menerima suara baru.',
      });
    }

    const optionResult = await pool.query(
      `SELECT id
       FROM options
       WHERE id = $1 AND poll_id = $2`,
      [optionId, poll.id]
    );

    if (optionResult.rowCount === 0) {
      return res.status(400).json({
        success: false,
        message: 'Opsi jawaban tidak ditemukan pada polling ini.',
      });
    }

    const voterSessionHash = hashVoterSid(req.voterSid);

    const voteResult = await pool.query(
      `INSERT INTO votes (poll_id, option_id, voter_session_hash)
       VALUES ($1, $2, $3)
       RETURNING id, poll_id, option_id, created_at`,
      [poll.id, optionId, voterSessionHash]
    );

    const vote = voteResult.rows[0];

    return res.status(201).json({
      success: true,
      message: 'Suara Anda berhasil dicatat.',
      data: {
        id: vote.id,
        pollId: vote.poll_id,
        optionId: vote.option_id,
        createdAt: vote.created_at,
      },
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Anda sudah memberikan suara pada polling ini.',
      });
    }
    return next(err);
  }
}