import { ItemModel } from '../db/models/item.model.js';

// helper
function mapItem(item) {
  if (!item) return null;

  return {
    id: item._id.toString(),
    name: item.name,
    age: item.age,
    course: item.course,
    email: item.email,
    grades: item.grades,
    image: item.image,
  };
}

// FIND ALL
export async function findAll() {
  const items = await ItemModel.find().lean();
  return items.map(mapItem);
}

// FIND BY ID
export async function findById(id) {
  const item = await ItemModel.findById(id).lean();
  return mapItem(item);
}

// CREATE
export async function create(payload) {
  const item = await ItemModel.create(payload);
  return mapItem(item.toObject());
}

// UPDATE
export async function update(id, changes) {
  const item = await ItemModel.findByIdAndUpdate(id, changes, {
    new: true,
  }).lean();

  return mapItem(item);
}

// REMOVE
export async function remove(id) {
  const result = await ItemModel.findByIdAndDelete(id);
  return !!result;
}