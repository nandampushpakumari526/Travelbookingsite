
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateBuses } from "../data/busGenerator";
import "./BusBooking.css";

function BusBooking() {
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];

  const [search, setSearch] = useState({
    from: "",
    to: "",
    date: "",
    seats: 1
  });

  const [buses, setBuses] = useState([]);
  const [searched, setSearched] = useState(false);
  const [selectedBus, setSelectedBus] = useState(null);

  const [passenger, setPassenger] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [counts, setCounts] = useState({
    adults: 1,
    children: 0,
    infants: 0
  });

  const [showTravelerPopup, setShowTravelerPopup] = useState(false);
  const [showPassengerForm, setShowPassengerForm] = useState(false);
  const [passengers, setPassengers] = useState([]);
  const [error, setError] = useState("");

  const totalTravelers =
    Number(counts.adults) +
    Number(counts.children) +
    Number(counts.infants);

  const passengerTypes = [
    ...Array(Number(counts.adults)).fill("Adult"),
    ...Array(Number(counts.children)).fill("Child"),
    ...Array(Number(counts.infants)).fill("Infant")
  ];

  function handleSearchChange(e) {
    setSearch({
      ...search,
      [e.target.name]: e.target.value
    });
  }

  function handlePassengerChange(e) {
    setPassenger({
      ...passenger,
      [e.target.name]: e.target.value
    });
  }

  // Traveler count selection
  function handleCountChange(category, value) {
    const updatedCounts = {
      ...counts,
      [category]: Number(value)
    };

    const newTotal =
      updatedCounts.adults +
      updatedCounts.children +
      updatedCounts.infants;

    if (newTotal > 6) {
      setError("You can select a maximum of 6 travelers.");
      return;
    }

    setCounts(updatedCounts);
    setError("");

    // Reset passenger details when traveler count changes
    if (selectedBus) {
      setSelectedBus(null);
      setShowPassengerForm(false);
      setPassengers([]);
    }
  }

  // Confirm traveler selection
  function nextToPassengerDetails() {
    if (totalTravelers < 1 || totalTravelers > 6) {
      setError("Please select between 1 and 6 travelers.");
      return;
    }

    setSearch({
      ...search,
      seats: totalTravelers
    });

    setPassengers(
      passengerTypes.map((category) => ({
        category,
        name: "",
        age: ""
      }))
    );

    setShowTravelerPopup(false);
    setShowPassengerForm(false);
    setError("");
  }

  // Individual passenger details
  function handlePassengerDetails(index, field, value) {
    const updatedPassengers = [...passengers];

    updatedPassengers[index] = {
      ...updatedPassengers[index],
      [field]: value
    };

    setPassengers(updatedPassengers);
  }

  // Validate passenger names and ages
  function validatePassengers() {
    if (passengers.length !== totalTravelers) {
      return false;
    }

    return passengers.every((person) => {
      if (!person.name.trim() || person.age === "") {
        return false;
      }

      const age = Number(person.age);

      if (!Number.isInteger(age) || age < 0 || age > 120) {
        return false;
      }

      if (person.category === "Adult") {
        return age >= 12;
      }

      if (person.category === "Child") {
        return age >= 2 && age <= 11;
      }

      if (person.category === "Infant") {
        return age < 2;
      }

      return false;
    });
  }

  // Search buses
  function searchBuses(e) {
    e.preventDefault();

    if (!search.from.trim() || !search.to.trim() || !search.date) {
      setError("Please enter all journey details.");
      return;
    }

    if (
      search.from.trim().toLowerCase() ===
      search.to.trim().toLowerCase()
    ) {
      setError("Boarding and destination cities cannot be the same.");
      return;
    }

    if (search.date < today) {
      setError("Please select today or a future date.");
      return;
    }

    if (totalTravelers < 1 || totalTravelers > 6) {
      setError("Please select between 1 and 6 travelers.");
      return;
    }

    setSearch({
      ...search,
      seats: totalTravelers
    });

    setError("");
    setSelectedBus(null);
    setShowPassengerForm(false);
    setPassengers([]);
    setSearched(true);

    setBuses(
      generateBuses(search.from.trim(), search.to.trim())
    );
  }

  // Confirm bus booking and navigate to payment
  function bookBus(e) {
    e.preventDefault();

    if (!selectedBus) {
      setError("Please select a bus.");
      return;
    }

    if (!validatePassengers()) {
      setError(
        "Please check all passenger names and ages. Adults: 12+, Children: 2–11, Infants: below 2."
      );
      return;
    }

    if (
      !passenger.name.trim() ||
      !passenger.email.trim() ||
      !passenger.phone.trim()
    ) {
      setError("Please enter all contact details.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(passenger.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(passenger.phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    // Create booking object
    const booking = {
      bookingId: "BS" + Date.now(),
      type: "Bus",
      route: `${search.from} to ${search.to}`,
      date: search.date,

      travelers: totalTravelers,

      passengerCounts: {
        adults: Number(counts.adults),
        children: Number(counts.children),
        infants: Number(counts.infants)
      },

      // Save every passenger's name, age and category
      passengers: passengers.map((person) => ({
        category: person.category,
        name: person.name.trim(),
        age: Number(person.age)
      })),

      // Booking contact details
      passenger: {
        name: passenger.name.trim(),
        email: passenger.email.trim(),
        phone: passenger.phone.trim()
      },

      service: `${selectedBus.operator} (${selectedBus.type})`,
      timing: `${selectedBus.departure} - ${selectedBus.arrival}`,
      amount: selectedBus.price * totalTravelers,
      status: "Booked",
      bookingDate: new Date().toLocaleString()
    };

    // Navigate to payment page.
    // Booking is NOT saved until payment succeeds.
    navigate("/payment", {
      state: {
        booking: booking
      }
    });
  }

  return (
    <div className="tg-bus-page">

      {/* Hero Section */}
      <section className="tg-bus-hero">
        <div className="tg-bus-overlay"></div>

        <div className="container tg-bus-hero-content">
          <span className="tg-bus-hero-label">
            <span></span> EXPLORE MORE, TRAVEL BETTER
          </span>

          <h1>
            Every road leads
            <br />
            <span>to a new adventure.</span>
          </h1>

          <p>
            Discover comfortable bus journeys and explore your favorite
            destinations with TravelGo.
          </p>

          <div className="tg-bus-hero-features">
            <span>▣ Easy Booking</span>
            <span>✓ Simple Reservations</span>
            <span>♧ Comfortable Journeys</span>
          </div>
        </div>
      </section>

      <div className="container tg-bus-container">

        {/* Search Section */}
        <section className="tg-bus-search">
          <div className="tg-bus-search-heading">
            <div>
              <span className="tg-bus-eyebrow">PLAN YOUR JOURNEY</span>
              <h2>Find your bus</h2>
              <p>Choose your route and discover available buses.</p>
            </div>

            <div className="tg-bus-search-icon">🚌</div>
          </div>

          <form onSubmit={searchBuses}>
            <div className="row g-3">

              <div className="col-lg-3 col-md-6">
                <label className="tg-bus-label">FROM</label>
                <div className="tg-bus-input">
                  <span>⌖</span>
                  <input
                    type="text"
                    name="from"
                    placeholder="Boarding city"
                    value={search.from}
                    onChange={handleSearchChange}
                    required
                  />
                </div>
              </div>

              <div className="col-lg-3 col-md-6">
                <label className="tg-bus-label">TO</label>
                <div className="tg-bus-input">
                  <span>⌖</span>
                  <input
                    type="text"
                    name="to"
                    placeholder="Destination city"
                    value={search.to}
                    onChange={handleSearchChange}
                    required
                  />
                </div>
              </div>

              <div className="col-lg-3 col-md-6">
                <label className="tg-bus-label">JOURNEY DATE</label>
                <div className="tg-bus-input">
                  <span>▣</span>
                  <input
                    type="date"
                    name="date"
                    min={today}
                    value={search.date}
                    onChange={handleSearchChange}
                    required
                  />
                </div>
              </div>

              <div className="col-lg-3 col-md-6">
                <label className="tg-bus-label">TRAVELERS</label>
                <div className="tg-bus-input">
                  <span>♙</span>

                  <button
                    type="button"
                    className="traveler-open-button"
                    onClick={() => setShowTravelerPopup(true)}
                  >
                    {totalTravelers} Traveler(s) ▼
                  </button>
                </div>
              </div>

            </div>

            <button type="submit" className="tg-bus-search-button">
              🚌 Search Buses
            </button>
          </form>
        </section>

        {/* Traveler Selection Popup */}
        {showTravelerPopup && (
          <div
            className="traveler-modal-overlay"
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
              padding: "15px"
            }}
          >
            <div
              className="traveler-modal"
              style={{
                background: "#fff",
                padding: "25px",
                borderRadius: "12px",
                width: "100%",
                maxWidth: "550px",
                maxHeight: "90vh",
                overflowY: "auto",
                position: "relative"
              }}
            >
              <button
                type="button"
                className="traveler-close"
                onClick={() => setShowTravelerPopup(false)}
                style={{
                  position: "absolute",
                  right: "15px",
                  top: "10px",
                  border: "none",
                  background: "transparent",
                  fontSize: "25px"
                }}
              >
                ×
              </button>

              <h4>Select Travelers</h4>
              <p>Select up to 6 travelers for your bus journey.</p>

              <div className="mt-4">
                <h5>ADULTS (12 years and above)</h5>
                <small>On the day of travel</small>

                <div className="traveler-number-list">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={counts.adults === n ? "active" : ""}
                      onClick={() => handleCountChange("adults", n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="row mt-4">

                <div className="col-md-6">
                  <h5>CHILDREN (2–11 years)</h5>
                  <small>On the day of travel</small>

                  <div className="traveler-number-list">
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        className={counts.children === n ? "active" : ""}
                        onClick={() => handleCountChange("children", n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-md-6">
                  <h5>INFANTS (Below 2 years)</h5>
                  <small>On the day of travel</small>

                  <div className="traveler-number-list">
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        className={counts.infants === n ? "active" : ""}
                        onClick={() => handleCountChange("infants", n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              <div className="traveler-total mt-4">
                Total Travelers: <strong>{totalTravelers}</strong>
              </div>

              <button
                type="button"
                className="traveler-next-button"
                onClick={nextToPassengerDetails}
              >
                DONE
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="tg-bus-error">
            <span>!</span> {error}
          </div>
        )}

        {/* Available Buses */}
        {searched && (
          <section className="tg-bus-results">

            <div className="tg-bus-results-heading">
              <div>
                <span className="tg-bus-eyebrow">YOUR TRAVEL OPTIONS</span>
                <h2>Available buses</h2>
                <p>
                  {search.from} <span>→</span> {search.to}
                </p>
              </div>

              <div className="tg-bus-count">
                {buses.length} {buses.length === 1 ? "BUS" : "BUSES"}
              </div>
            </div>

            {buses.length > 0 ? (
              buses.map((bus) => (
                <div
                  className={`tg-bus-ticket ${
                    selectedBus?.id === bus.id ? "tg-bus-selected" : ""
                  }`}
                  key={bus.id}
                >
                  <div className="tg-bus-ticket-main">

                    <div className="tg-bus-operator">
                      <div className="tg-bus-operator-icon">🚌</div>
                      <div>
                        <h4>{bus.operator}</h4>
                        <span>{bus.type}</span>
                      </div>
                    </div>

                    <div className="tg-bus-route">

                      <div className="tg-bus-route-point">
                        <h3>{bus.departure}</h3>
                        <span>{bus.from}</span>
                      </div>

                      <div className="tg-bus-route-middle">
                        <span>{bus.duration}</span>
                        <div className="tg-bus-route-line">
                          <i></i>
                          <span>🚌</span>
                          <i></i>
                        </div>
                        <small>Bus Journey</small>
                      </div>

                      <div className="tg-bus-route-point">
                        <h3>{bus.arrival}</h3>
                        <span>{bus.to}</span>
                      </div>

                    </div>

                    <div className="tg-bus-price">
                      <span>PRICE / SEAT</span>
                      <h3>
                        ₹{bus.price.toLocaleString("en-IN")}
                      </h3>

                      <button
                        type="button"
                        className={
                          selectedBus?.id === bus.id
                            ? "tg-bus-selected-button"
                            : "tg-bus-select-button"
                        }
                        onClick={() => {
                          setSelectedBus(bus);

                          setPassengers(
                            passengerTypes.map((category) => ({
                              category,
                              name: "",
                              age: ""
                            }))
                          );

                          setShowPassengerForm(true);
                          setError("");
                        }}
                      >
                        {selectedBus?.id === bus.id
                          ? "✓ Selected"
                          : "Select Bus"}
                      </button>
                    </div>

                  </div>

                  {selectedBus?.id === bus.id && (
                    <div className="tg-bus-selected-note">
                      ✓ This bus is selected for your booking.
                    </div>
                  )}

                </div>
              ))
            ) : (
              <div className="tg-bus-empty">
                <div>🚌</div>
                <h3>No buses found</h3>
                <p>
                  We couldn't find buses for this route. Try different
                  boarding or destination cities.
                </p>
              </div>
            )}

          </section>
        )}

        {/* Passenger Details */}
        {selectedBus && showPassengerForm && (
          <section className="tg-bus-passenger">

            <div className="tg-bus-passenger-heading">
              <span className="tg-bus-eyebrow">FINAL STEP</span>
              <h2>Complete your bus booking</h2>
              <p>Enter the details of everyone travelling.</p>
            </div>

            {/* Booking Summary */}
            <div className="tg-bus-summary">

              <div className="tg-bus-summary-route">
                <div>
                  <span>BOARDING POINT</span>
                  <h3>{selectedBus.from}</h3>
                  <p>{selectedBus.departure}</p>
                </div>

                <div className="tg-bus-summary-icon">🚌</div>

                <div>
                  <span>DESTINATION</span>
                  <h3>{selectedBus.to}</h3>
                  <p>{selectedBus.arrival}</p>
                </div>
              </div>

              <div className="tg-bus-summary-details">
                <div>
                  <span>Bus Operator</span>
                  <strong>{selectedBus.operator}</strong>
                </div>

                <div>
                  <span>Bus Type</span>
                  <strong>{selectedBus.type}</strong>
                </div>

                <div>
                  <span>Journey Date</span>
                  <strong>{search.date}</strong>
                </div>

                <div>
                  <span>Travelers</span>
                  <strong>{totalTravelers} Person(s)</strong>
                </div>

                <div>
                  <span>Adults / Children / Infants</span>
                  <strong>
                    {counts.adults} / {counts.children} / {counts.infants}
                  </strong>
                </div>

                <div className="tg-bus-total">
                  <span>Total Amount</span>
                  <strong>
                    ₹{(
                      selectedBus.price * totalTravelers
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

            </div>

            {/* Passenger Form */}
            <form className="tg-bus-passenger-form" onSubmit={bookBus}>

              <h3>Individual Passenger Details</h3>

              {passengers.map((person, index) => (
                <div
                  className="row g-3 mb-3 border rounded p-3"
                  key={index}
                >

                  <h5>
                    {person.category}{" "}
                    {passengers
                      .slice(0, index + 1)
                      .filter((p) => p.category === person.category).length}
                  </h5>

                  <div className="col-md-6">
                    <label>Passenger Name</label>

                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter passenger name"
                      value={person.name}
                      onChange={(e) =>
                        handlePassengerDetails(index, "name", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label>Age</label>

                    <input
                      type="number"
                      className="form-control"
                      placeholder="Enter age"
                      min="0"
                      max="120"
                      value={person.age}
                      onChange={(e) =>
                        handlePassengerDetails(index, "age", e.target.value)
                      }
                      required
                    />
                  </div>

                </div>
              ))}

              <h3 className="mt-4">Booking Contact Details</h3>

              <div className="row g-4">

                <div className="col-md-4">
                  <label>Contact Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter contact name"
                    value={passenger.name}
                    onChange={handlePassengerChange}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter email address"
                    value={passenger.email}
                    onChange={handlePassengerChange}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit phone number"
                    maxLength="10"
                    value={passenger.phone}
                    onChange={handlePassengerChange}
                    required
                  />
                </div>

              </div>

              <div className="tg-bus-confirm-area">
                <div>
                  <span>YOUR TOTAL</span>
                  <h3>
                    ₹{(
                      selectedBus.price * totalTravelers
                    ).toLocaleString("en-IN")}
                  </h3>
                </div>

                <button type="submit" className="tg-bus-confirm-button">
                  Confirm Bus Booking <span>→</span>
                </button>
              </div>

            </form>

          </section>
        )}

        {/* Bottom Features */}
        <section className="tg-bus-bottom-info">

          <div>
            <span>🚌</span>
            <div>
              <h4>Easy Bus Booking</h4>
              <p>Find your preferred bus with ease.</p>
            </div>
          </div>

          <div>
            <span>✓</span>
            <div>
              <h4>Simple Reservations</h4>
              <p>Manage your bookings in one place.</p>
            </div>
          </div>

          <div>
            <span>♡</span>
            <div>
              <h4>Enjoy Your Journey</h4>
              <p>Plan your next trip with TravelGo.</p>
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}

export default BusBooking;
