import mongoose from 'mongoose';

const intentSchema = new mongoose.Schema({
  intent: {
    type: String,
    required: true,
    unique: true // Ensures intent names are unique
  },
  patterns: {
    type: [String],
    required: true
  },
  responses: {
    type: [String],
    required: true
  }
});

const Intent = mongoose.model('Intent', intentSchema);

export default Intent;