import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  setUserActiveStatus,
} from '../services/userService.js';

// Controllers for admin user management – all routes require admin auth.

export const adminCreateUser = async (req, res, next) => {
  try {
    const user = await createUser(req.body);
    return res.status(201).json({ message: 'User created successfully.', user });
  } catch (error) {
    next(error);
  }
};

export const adminGetUsers = async (req, res, next) => {
  try {
    const { page, limit, role, search } = req.query;
    const result = await getUsers({ page, limit, role, search });
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const adminGetUserById = async (req, res, next) => {
  try {
    const user = await getUserById(req.params.id);
    return res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

export const adminUpdateUser = async (req, res, next) => {
  try {
    const user = await updateUser(req.params.id, req.body);
    return res.status(200).json({ message: 'User updated successfully.', user });
  } catch (error) {
    next(error);
  }
};

export const adminSetUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await setUserActiveStatus(req.params.id, isActive, req.user.id);
    return res.status(200).json({ message: 'User status updated.', user });
  } catch (error) {
    next(error);
  }
};
