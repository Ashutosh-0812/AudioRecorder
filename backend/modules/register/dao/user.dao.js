const { User } = require('./user.model');

async function findUserByEmail(email) {
  return User.findOne({ email });
}

async function createUser(data) {
  return User.create(data);
}

module.exports = {
  findUserByEmail,
  createUser
};