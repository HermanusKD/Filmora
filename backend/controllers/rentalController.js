const mongoose = require('mongoose');
const Rental = require('../models/Rental');
const Movie = require('../models/Movie');

class RentalError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
function sendError(res, error, message) {
    if (error instanceof RentalError) {
        return res.status(error.status).json({ message: error.message });
    }
    if (error.name === 'VersionError' || error.code === 11000) {
        return res.status(409).json({ message: 'Rental changed. Refresh and try again.' });
    }
    console.error(message, error.name);
    return res.status(500).json({ message });
}

const createRental = async (req, res) => {
    try {
        const { movieId } = req.body || {};
        if (typeof movieId !== 'string' || !mongoose.isObjectIdOrHexString(movieId)) {
            return res.status(400).json({ message: 'Valid movie ID is required' });
        }

        const rentalId = await mongoose.connection.transaction(async session => {
            const movie = await Movie.findById(movieId).session(session);
            if (!movie) throw new RentalError(404, 'Movie not found');
            if (!movie.isActive) throw new RentalError(400, 'This movie is no longer available');
            if (movie.availableCopies <= 0) {
                throw new RentalError(400, 'No copies of this movie are currently available');
            }
            const existing = await Rental.findOne({
                userId: req.user._id, movieId, status: { $in: ['active', 'overdue'] }
            }).session(session);
            if (existing) throw new RentalError(400, 'You already have this movie rented');

            const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            // Both writes commit together. Concurrent writes to this movie conflict and retry.
            movie.availableCopies -= 1;
            await movie.save({ session });
            const [rental] = await Rental.create([{
                userId: req.user._id, movieId, dueDate, status: 'active'
            }], { session });
            return rental._id;
        });

        const populatedRental = await Rental.findById(rentalId)
            .populate('movieId', 'title rentalPrice image')
            .populate('userId', 'name email');
        return res.status(201).json({
            message: 'Movie rented successfully', rental: populatedRental
        });
    } catch (error) {
        return sendError(res, error, 'Failed to rent movie');
    }
};

const getMyRentals = async (req, res) => {
    try {
        const rentals = await Rental.find({ userId: req.user._id })
            .populate('movieId', 'title rentalPrice image')
            .sort({ createdAt: -1 });
        return res.json({ rentals });
    } catch (error) {
        return sendError(res, error, 'Failed to retrieve rentals');
    }
};

const returnMovie = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({ message: 'Invalid rental ID' });
        }

        const rental = await mongoose.connection.transaction(async session => {
            const rental = await Rental.findById(req.params.id).session(session);
            if (!rental) throw new RentalError(404, 'Rental not found');
            if (!rental.userId.equals(req.user._id)) {
                throw new RentalError(403, 'You can only return your own rentals');
            }
            if (rental.status === 'returned') {
                throw new RentalError(400, 'This movie has already been returned');
            }

            rental.status = 'returned';
            rental.returnDate = new Date();
            await rental.save({ session });
            const movie = await Movie.findById(rental.movieId).session(session);
            if (movie && movie.availableCopies < movie.totalCopies) {
                movie.availableCopies += 1;
                await movie.save({ session });
            }
            return rental;
        });
        return res.json({ message: 'Movie returned successfully', rental });
    } catch (error) {
        return sendError(res, error, 'Failed to return movie');
    }
};

module.exports = { createRental, getMyRentals, returnMovie };
