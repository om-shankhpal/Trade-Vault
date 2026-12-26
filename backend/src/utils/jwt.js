import jwt from "jsonwebtoken";

export const getTokenVersion = (user) => user?.tokenVersion ?? 0;

export const tokenMatchesUser = (decoded, user) =>
  (decoded?.tokenVersion ?? 0) === getTokenVersion(user);

export const generateToken = (userId, tokenVersion = 0) => {
  return jwt.sign(
    { userId, tokenVersion },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN,
    }
  );
};
