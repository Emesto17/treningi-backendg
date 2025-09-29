// treningi-backend/server.js
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { sequelize } = require("./index/models"); // korzystamy z index/models
const authRoutes = require("./routes/authRoutes");
const locationRoutes = require("./routes/locationRoutes");
const profileClientRoutes = require("./routes/profileClientRoutes");
const profileTrainerRoutes = require("./routes/profileTrainerRoutes");
const matchRoutes = require("./routes/matchRoutes"); // nowa trasa

const app = express();
app.use(cors());
app.use(express.json());

// test
app.get("/", (req, res) => res.send("API działa 🚀"));

// podpinanie tras (nie usuwamy nic co już masz)
app.use("/api/auth", authRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/client/profile", profileClientRoutes);
app.use("/api/trainer/profile", profileTrainerRoutes);
app.use("/api/match", require("./routes/matchRoutes"));

const PORT = process.env.PORT || 5000;

// sync bazy i start serwera
sequelize
    .sync({ alter: true })
    .then(async () => {
        console.log("✅ Połączono z bazą i zsynchronizowano modele");

        // opcjonalny seed demo: jeśli nie ma trenerów, dodamy kilka (bez duplikatów)
        try {
            const { ProfileTrainer, User, Location } = require("./index/models");
            const trainersCount = await ProfileTrainer.count();
            if (trainersCount === 0) {
                console.log("🔹 Seed demo trenerów...");
                const demoTrainers = [
                    { name: "Marek Kowalski", email: "marek@t.pl", password: "pass", role: "trainer", price: 80, trainings: ["Sztuki walki", "Trening motoryczny"], extras: ["sprzęt do sportów walki"], lat: 50.061, lng: 19.937 },
                    { name: "Anna Zielińska", email: "anna@t.pl", password: "pass", role: "trainer", price: 120, trainings: ["Pilates", "Yoga"], extras: ["sauna"], lat: 50.03, lng: 19.95 },
                    { name: "Piotr Nowak", email: "piotr@t.pl", password: "pass", role: "trainer", price: 200, trainings: ["Trening motoryczny"], extras: ["masaż po treningu"], lat: 50.07, lng: 19.92 },
                    { name: "Ewa S.", email: "ewa@t.pl", password: "pass", role: "trainer", price: 60, trainings: ["Sztuki walki"], extras: [], lat: 50.05, lng: 19.98 },
                    { name: "Klara B.", email: "klara@t.pl", password: "pass", role: "trainer", price: 150, trainings: ["Yoga", "Pilates"], extras: ["basen"], lat: 50.08, lng: 20.01 },
                ];
                for (const t of demoTrainers) {
                    const [user, created] = await User.findOrCreate({
                        where: { email: t.email },
                        defaults: { name: t.name, email: t.email, password: t.password, role: "trainer" },
                    });
                    // utwórz profile trenera jeśli nie ma
                    const [prof] = await ProfileTrainer.findOrCreate({
                        where: { UserId: user.id },
                        defaults: {
                            UserId: user.id,
                            bio: `${t.name} - demo trener`,
                            price: t.price,
                            trainings: JSON.stringify(t.trainings),
                            extras: JSON.stringify(t.extras),
                        },
                    });
                    // location (demo)
                    await Location.findOrCreate({
                        where: { userId: user.id },
                        defaults: { userId: user.id, latitude: t.lat, longitude: t.lng, address: null },
                    });
                }
                console.log("🔹 Seed demo zakończony.");
            }
        } catch (e) {
            console.warn("⚠️ Seed demo nie został wykonany:", e.message);
        }

        app.listen(PORT, () => {
            console.log(`🚀 Serwer działa na http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("❌ Błąd połączenia z bazą:", err);
    });
