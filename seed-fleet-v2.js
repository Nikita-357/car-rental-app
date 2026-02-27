const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const vehicles = [
    {
        make: "Mercedes-Benz",
        model: "E-Class",
        year: 2023,
        type: "Luxury",
        plate: "DL 1C AB 1234",
        dailyRate: 15000,
        location: "south-delhi",
        mileage: 5000,
        securityDepositAmount: 25000,
        insurancePricePerDay: 1500,
        image: "https://images.pexels.com/photos/810357/pexels-photo-810357.jpeg?auto=compress&cs=tinysrgb&w=800",
        coordinates: { lat: 28.5272, lng: 77.2159 }
    },
    {
        make: "BMW",
        model: "5 Series",
        year: 2022,
        type: "Luxury",
        plate: "DL 2C XY 5678",
        dailyRate: 14000,
        location: "gurgaon",
        mileage: 8500,
        securityDepositAmount: 20000,
        insurancePricePerDay: 1400,
        image: "https://images.pexels.com/photos/100650/pexels-photo-100650.jpeg?auto=compress&cs=tinysrgb&w=800",
        coordinates: { lat: 28.4595, lng: 77.0266 }
    },
    {
        make: "Audi",
        model: "A6",
        year: 2023,
        type: "Luxury",
        plate: "HR 26 BD 0001",
        dailyRate: 13500,
        location: "south-delhi",
        mileage: 3200,
        securityDepositAmount: 22000,
        insurancePricePerDay: 1300,
        image: "https://images.pexels.com/photos/1035108/pexels-photo-1035108.jpeg?auto=compress&cs=tinysrgb&w=800",
        coordinates: { lat: 28.5672, lng: 77.2100 }
    },
    {
        make: "Land Rover",
        model: "Range Rover Velar",
        year: 2023,
        type: "SUV",
        plate: "DL 3C JK 9999",
        dailyRate: 25000,
        location: "new-delhi",
        mileage: 1200,
        securityDepositAmount: 50000,
        insurancePricePerDay: 2500,
        image: "https://images.pexels.com/photos/1149137/pexels-photo-1149137.jpeg?auto=compress&cs=tinysrgb&w=800",
        coordinates: { lat: 28.6139, lng: 77.2090 }
    },
    {
        make: "Toyota",
        model: "Fortuner Legender",
        year: 2023,
        type: "SUV",
        plate: "UP 16 AT 7777",
        dailyRate: 9500,
        location: "noida",
        mileage: 15000,
        securityDepositAmount: 15000,
        insurancePricePerDay: 900,
        image: "https://images.pexels.com/photos/3358245/pexels-photo-3358245.jpeg?auto=compress&cs=tinysrgb&w=800",
        coordinates: { lat: 28.5355, lng: 77.3910 }
    },
    {
        make: "Honda",
        model: "City e:HEV",
        year: 2024,
        type: "Sedan",
        plate: "DL 4C LM 4321",
        dailyRate: 4500,
        location: "west-delhi",
        mileage: 2500,
        securityDepositAmount: 7000,
        insurancePricePerDay: 450,
        image: "https://images.pexels.com/photos/3311574/pexels-photo-3311574.jpeg?auto=compress&cs=tinysrgb&w=800",
        coordinates: { lat: 28.6387, lng: 77.1000 }
    },
    {
        make: "Mahindra",
        model: "Thar RWD",
        year: 2023,
        type: "SUV",
        plate: "DL 8C PP 0007",
        dailyRate: 5500,
        location: "north-delhi",
        mileage: 11000,
        securityDepositAmount: 10000,
        insurancePricePerDay: 600,
        image: "https://images.pexels.com/photos/733745/pexels-photo-733745.jpeg?auto=compress&cs=tinysrgb&w=800",
        coordinates: { lat: 28.6892, lng: 77.2144 }
    },
    {
        make: "Skoda",
        model: "Slavia",
        year: 2023,
        type: "Sedan",
        plate: "DL 9C QQ 8888",
        dailyRate: 3800,
        location: "east-delhi",
        mileage: 6000,
        securityDepositAmount: 5000,
        insurancePricePerDay: 400,
        image: "https://images.pexels.com/photos/3729464/pexels-photo-3729464.jpeg?auto=compress&cs=tinysrgb&w=800",
        coordinates: { lat: 28.6289, lng: 77.2778 }
    }
];

async function seedFleet() {
    const MONGODB_URI = "mongodb+srv://nikitajedia:200373@drivehub.2gtatuj.mongodb.net/?appName=DriveHub";

    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        // Dynamically define/get the model
        const Vehicle = mongoose.models.Vehicle || mongoose.model('Vehicle', new mongoose.Schema({
            make: String,
            model: String,
            year: Number,
            type: String,
            plate: { type: String, unique: true },
            dailyRate: Number,
            location: String,
            mileage: Number,
            securityDepositAmount: Number,
            insurancePricePerDay: Number,
            image: String,
            coordinates: { lat: Number, lng: Number }
        }));

        console.log('Clearing existing fleet...');
        await Vehicle.deleteMany({});

        console.log('Seeding new premium fleet...');
        await Vehicle.insertMany(vehicles);

        console.log('Successfully seeded 8 premium vehicles!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding Error:', err);
        process.exit(1);
    }
}

seedFleet();
