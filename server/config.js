export const config = {
  get host() {
    return process.env.HOST || '127.0.0.1';
  },
  get port() {
    return Number(process.env.PORT || 3001);
  },
  get mongoUrl() {
    return (
      process.env.MONGODB_URI ||
      process.env.MONGO_URL ||
      'mongodb://127.0.0.1:27017'
    );
  },
  get dbName() {
    return process.env.MONGO_DB || 'react-express-mongodb-playground';
  },
};
