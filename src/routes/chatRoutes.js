const express = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { sendChatMessage } = require('../controllers/chatController');

const router = express.Router();
router.use(authMiddleware);

router.post(
  '/',
  [
    body('message')
      .isString()
      .withMessage('Pesan harus berupa teks')
      .trim()
      .notEmpty()
      .withMessage('Pesan tidak boleh kosong')
      .isLength({ max: 1000 })
      .withMessage('Pesan maksimal 1000 karakter'),
  ],
  validateRequest,
  sendChatMessage
);

module.exports = router;