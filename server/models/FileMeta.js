// simple helper that will be used within routes if needed
// Not required but included for future Extensibility


const { ObjectId } = require('mongodb');


class FileMeta {
constructor(db) {
this.collection = db.collection('filemetas');
}


async create(meta) {
const res = await this.collection.insertOne(meta);
return res.insertedId;
}


async list() {
return this.collection.find().sort({ uploadedAt: -1 }).toArray();
}


async findById(id) {
return this.collection.findOne({ _id: new ObjectId(id) });
}
}


module.exports = FileMeta;