import { Router } from 'express';
import {
  createPoll,
  getPollByAccessCode,
} from '../controllers/pollController.js';
import { submitVote } from '../controllers/voteController.js';

const router = Router();

router.post('/', createPoll);
router.get('/:accessCode', getPollByAccessCode);
router.post('/:accessCode/vote', submitVote);

export default router;