import { Router } from 'express';
import {
  getPollManageBySecretToken,
  updatePollStatus,
} from '../controllers/pollController.js';

const router = Router();

router.get('/:secretToken', getPollManageBySecretToken);
router.patch('/:secretToken/status', updatePollStatus);

export default router;