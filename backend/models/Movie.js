const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      maxlength: 200,
      trim: true
    },

    description: {
      type: String,
      required: true,
      maxlength: 5000
    },

    genreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Genre',
      required: true
    },

    releaseYear: {
      type: Number,
      required: true,
      min: 1888,
      max: 2100,
      validate: Number.isInteger
    },

    director: {
      type: String,
      required: true,
      maxlength: 200
    },

    cast: {
      type: [String],
      default: [],
      validate: v => v.length <= 100 && v.every(name => name.length <= 200)
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
      validate: Number.isInteger
    },

    rating: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },

    rentalPrice: {
      type: Number,
      required: true,
      min: 0,
      max: 100000
    },

    image: {
      type: String,
      maxlength: 2048,
      validate: v => !v || /^https:\/\//i.test(v)
    },

    totalCopies: {
      type: Number,
      required: true,
      min: 0,
      max: 10000,
      validate: Number.isInteger,
      default: 1
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0,
      max: 10000,
      validate: Number.isInteger,
      default: 1
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    optimisticConcurrency: true
  }
);

movieSchema.index({
  title: 'text',
  description: 'text',
  director: 'text'
});

module.exports = mongoose.model('Movie', movieSchema);
