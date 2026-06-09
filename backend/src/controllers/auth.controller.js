const { body } = require('express-validator');
const authService = require('../services/auth.service');
const apiResponse = require('../utils/apiResponse');

const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Debe proporcionar un email válido'),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('firstName').trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('lastName').trim().notEmpty().withMessage('El apellido es obligatorio'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Debe proporcionar un email válido'),
  body('password').notEmpty().withMessage('La contraseña es obligatoria'),
];

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    apiResponse(res, 201, 'Usuario registrado correctamente', result);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    apiResponse(res, 200, 'Inicio de sesión exitoso', result);
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user._id);
    apiResponse(res, 200, 'Perfil de usuario obtenido correctamente', user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  registerValidation,
  loginValidation,
};
