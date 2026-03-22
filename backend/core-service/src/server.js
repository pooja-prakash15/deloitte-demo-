require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { venuesRouter } = require("./routes/venues");
const { vendorsRouter } = require("./routes/vendors");
const { eventsRouter } = require("./routes/events");
const { bookingsRouter } = require("./routes/bookings");
const { attendeesRouter } = require("./routes/attendees");
const { reportsRouter } = require("./routes/reports");

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/venues", venuesRouter);
app.use("/api/vendors", vendorsRouter);
app.use("/api/events", eventsRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api", attendeesRouter);
app.use("/api/reports", reportsRouter);

app.use((err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const port = Number(process.env.SERVER_PORT || 8082);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`core-service listening on http://localhost:${port}`);
});

