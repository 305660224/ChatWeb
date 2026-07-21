import express from 'express';
import * as controller from '../controllers/request.controller.js';

const router = express.Router();

router.get('/', controller.getAll);
router.get('/:id', controller.getOne);
router.post('/', controller.create);
router.patch('/:id/estado', controller.updateStatus);
router.patch('/:id/cancelar', controller.cancel);
router.patch('/:id/resolver', controller.resolve);

export default router;