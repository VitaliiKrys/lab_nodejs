import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    name: String,
    age: Number,
    course: Number,
    email: String,
    grades: [Number],
    image: String,
    avatar: String,
  },
  {
    versionKey: false,
  },
);

export const ItemModel = mongoose.model('Item', schema);
