
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateFlights } from "../data/flightGenerator";
import "./FlightBooking.css";

function FlightBooking() {
  const navigate = useNavigate();

  const [search, setSearch] = useState({
    from: "",
    to: "",
    date: "",
    travelers: 1
  });

  const [flights, setFlights] = useState([]);
  const [searched, setSearched] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState(null);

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

  const today = new Date().toISOString().split("T")[0];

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

  function handleCountChange(category, value) {
    setCounts({
      ...counts,
      [category]: Number(value)
    });
  }

  function nextToPassengerDetails() {
    if (totalTravelers < 1 || totalTravelers > 9) {
      setError("Please select between 1 and 9 travelers.");
      return;
    }

    setSearch({
      ...search,
      travelers: totalTravelers
    });

    setPassengers(
      passengerTypes.map((category) => ({
        category,
        name: "",
        age: ""
      }))
    );

    setShowTravelerPopup(false);
    setShowPassengerForm(true);
    setError("");
  }

  function handlePassengerDetails(index, field, value) {
    const updatedPassengers = [...passengers];

    updatedPassengers[index] = {
      ...updatedPassengers[index],
      [field]: value
    };

    setPassengers(updatedPassengers);
  }

  function validatePassengers() {
    if (passengers.length !== totalTravelers) {
      return false;
    }

    return passengers.every((person) => {
      const age = Number(person.age);

      if (!person.name.trim() || person.age === "") {
        return false;
      }

      if (person.category === "Adult") {
        return age >= 12 && age <= 120;
      }

      if (person.category === "Child") {
        return age >= 2 && age < 12;
      }

      if (person.category === "Infant") {
        return age >= 0 && age < 2;
      }

      return false;
    });
  }

  function searchFlights(e) {
    e.preventDefault();

    if (
      search.from.trim().toLowerCase() ===
      search.to.trim().toLowerCase()
    ) {
      setError("Departure and destination cannot be the same.");
      return;
    }

    if (search.date < today) {
      setError("Please select today or a future date.");
      return;
    }

    if (totalTravelers < 1 || totalTravelers > 9) {
      setError("Please select between 1 and 9 travelers.");
      return;
    }

    setSearch({
      ...search,
      travelers: totalTravelers
    });

    setError("");
    setSelectedFlight(null);
    setShowPassengerForm(false);
    setPassengers([]);
    setSearched(true);

    setFlights(
      generateFlights(search.from.trim(), search.to.trim())
    );
  }

  // Confirm Flight Booking and Navigate to Payment
  function bookFlight(e) {
    e.preventDefault();

    if (!selectedFlight) {
      setError("Please select a flight.");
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

    // Create complete booking details
    const booking = {
      bookingId: "FL" + Date.now(),
      type: "Flight",
      route: `${search.from} to ${search.to}`,
      date: search.date,

      travelers: totalTravelers,

      passengerCounts: {
        adults: Number(counts.adults),
        children: Number(counts.children),
        infants: Number(counts.infants)
      },

      // Individual passenger details
      passengers: passengers.map((person) => ({
        category: person.category,
        name: person.name.trim(),
        age: Number(person.age)
      })),

      // Contact details
      passenger: {
        name: passenger.name.trim(),
        email: passenger.email.trim(),
        phone: passenger.phone.trim()
      },

      service: selectedFlight.airline,

      timing: `${selectedFlight.departure} - ${selectedFlight.arrival}`,

      amount: selectedFlight.price * totalTravelers,

      status: "Booked",
      bookingDate: new Date().toLocaleString()
    };

    setError("");

    // Navigate to Payment page
    navigate("/payment", {
      state: {
        booking: booking
      }
    });
  }

  return (
    <div className="tg-flight-page">

      {/* Hero Section */}
      <section className="tg-flight-hero">
        <div className="tg-hero-overlay"></div>

        <div className="container tg-hero-content">
          <span className="tg-hero-label">
            <span></span> YOUR JOURNEY STARTS HERE
          </span>

          <h1>
            The world is waiting.
            <br />
            <span>Let's fly there.</span>
          </h1>

          <p>
            Discover new destinations and enjoy a comfortable journey
            with TravelGo.
          </p>

          <div className="tg-hero-features">
            <span>✈ Easy Booking</span>
            <span>✓ Simple Reservations</span>
            <span>◷ Flexible Travel</span>
          </div>
        </div>

        <div className="tg-hero-bottom"></div>
      </section>

      <div className="container tg-flight-container">

        {/* Flight Search */}
        <section className="tg-search-panel">
          <div className="tg-search-heading">
            <div>
              <span className="tg-eyebrow">PLAN YOUR TRIP</span>
              <h2>Find your perfect flight</h2>
              <p>Choose your route and discover available flights.</p>
            </div>

            <div className="tg-search-plane">✈</div>
          </div>

          <form onSubmit={searchFlights}>
            <div className="row g-3">

              <div className="col-lg-3 col-md-6">
                <label className="tg-label">FROM</label>
                <div className="tg-input-wrapper">
                  <span>⌖</span>
                  <input
                    type="text"
                    name="from"
                    placeholder="Departure city"
                    value={search.from}
                    onChange={handleSearchChange}
                    required
                  />
                </div>
              </div>

              <div className="col-lg-3 col-md-6">
                <label className="tg-label">TO</label>
                <div className="tg-input-wrapper">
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
                <label className="tg-label">DEPARTURE DATE</label>
                <div className="tg-input-wrapper">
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
                <label className="tg-label">TRAVELERS</label>

                <div className="tg-input-wrapper">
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

            <button type="submit" className="tg-search-button">
              <span>✈</span> Search Flights
            </button>
          </form>
        </section>

        {/* Traveler Selection Popup */}
        {showTravelerPopup && (
          <div className="traveler-modal-overlay">
            <div className="traveler-modal">

              <button
                type="button"
                className="traveler-close"
                onClick={() => setShowTravelerPopup(false)}
              >
                ×
              </button>

              <h4>Select Travelers</h4>

              <div className="mt-4">
                <h5>ADULTS (12 years and above)</h5>
                <small>On the day of travel</small>

                <div className="traveler-number-list">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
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
                    {[0, 1, 2, 3, 4, 5, 6].map((n) => (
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
                    {[0, 1, 2, 3, 4, 5, 6].map((n) => (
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

              <div className="traveler-total">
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

        {/* Error Message */}
        {error && (
          <div className="tg-error-message">
            <span>!</span> {error}
          </div>
        )}

        {/* Search Results */}
        {searched && (
          <section className="tg-results-section">

            <div className="tg-results-heading">
              <div>
                <span className="tg-eyebrow">YOUR OPTIONS</span>
                <h2>Available flights</h2>
                <p>
                  {search.from} <span>→</span> {search.to}
                </p>
              </div>

              <div className="tg-results-count">
                {flights.length} {flights.length === 1 ? "FLIGHT" : "FLIGHTS"}
              </div>
            </div>

            {flights.length > 0 ? (
              flights.map((flight) => (
                <div
                  className={`tg-flight-ticket ${
                    selectedFlight?.id === flight.id
                      ? "tg-ticket-selected"
                      : ""
                  }`}
                  key={flight.id}
                >
                  <div className="tg-ticket-main">

                    <div className="tg-airline">
                      <div className="tg-airline-logo">✈</div>
                      <div>
                        <h4>{flight.airline}</h4>
                        <span>{flight.duration}</span>
                      </div>
                    </div>

                    <div className="tg-route-info">
                      <div className="tg-route-point">
                        <h3>{flight.departure}</h3>
                        <span>{flight.from}</span>
                      </div>

                      <div className="tg-route-middle">
                        <span>{flight.duration}</span>
                        <div className="tg-route-line">
                          <i></i>
                          <span>✈</span>
                          <i></i>
                        </div>
                        <small>Direct Flight</small>
                      </div>

                      <div className="tg-route-point">
                        <h3>{flight.arrival}</h3>
                        <span>{flight.to}</span>
                      </div>
                    </div>

                    <div className="tg-ticket-price">
                      <span>PRICE / PERSON</span>
                      <h3>
                        ₹{flight.price.toLocaleString("en-IN")}
                      </h3>

                      <button
                        type="button"
                        className={
                          selectedFlight?.id === flight.id
                            ? "tg-selected-button"
                            : "tg-select-button"
                        }
                        onClick={() => {
                          setSelectedFlight(flight);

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
                        {selectedFlight?.id === flight.id
                          ? "✓ Selected"
                          : "Select Flight"}
                      </button>
                    </div>

                  </div>

                  {selectedFlight?.id === flight.id && (
                    <div className="tg-selected-note">
                      <span>✓</span> This flight is selected for your booking.
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="tg-no-flights">
                <div>✈</div>
                <h3>No flights found</h3>
                <p>
                  We couldn't find flights for this route. Try different
                  departure or destination cities.
                </p>
              </div>
            )}

          </section>
        )}

        {/* Passenger Details */}
        {selectedFlight && showPassengerForm && (
          <section className="tg-passenger-section">

            <div className="tg-passenger-heading">
              <span className="tg-eyebrow">FINAL STEP</span>
              <h2>Complete your booking</h2>
              <p>Enter the details of everyone travelling.</p>
            </div>

            <div className="tg-booking-summary">

              <div className="tg-summary-route">
                <div>
                  <span>DEPARTURE</span>
                  <h3>{selectedFlight.from}</h3>
                  <p>{selectedFlight.departure}</p>
                </div>

                <div className="tg-summary-plane">✈</div>

                <div>
                  <span>ARRIVAL</span>
                  <h3>{selectedFlight.to}</h3>
                  <p>{selectedFlight.arrival}</p>
                </div>
              </div>

              <div className="tg-summary-details">
                <div>
                  <span>Airline</span>
                  <strong>{selectedFlight.airline}</strong>
                </div>

                <div>
                  <span>Travel date</span>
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

                <div className="tg-total-price">
                  <span>Total amount</span>
                  <strong>
                    ₹{(
                      selectedFlight.price * totalTravelers
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

            </div>

            <form className="tg-passenger-form" onSubmit={bookFlight}>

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
                        handlePassengerDetails(
                          index,
                          "name",
                          e.target.value
                        )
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
                        handlePassengerDetails(
                          index,
                          "age",
                          e.target.value
                        )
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

              <div className="tg-confirm-area">
                <div>
                  <span>YOUR TOTAL</span>
                  <h3>
                    ₹{(
                      selectedFlight.price * totalTravelers
                    ).toLocaleString("en-IN")}
                  </h3>
                </div>

                <button type="submit" className="tg-confirm-button">
                  Confirm Booking <span>→</span>
                </button>
              </div>

            </form>

          </section>
        )}

        {/* Bottom Information */}
        <section className="tg-bottom-info">

          <div>
            <span>✈</span>
            <div>
              <h4>Easy Flight Booking</h4>
              <p>Find your preferred flight with ease.</p>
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
              <h4>Travel with Confidence</h4>
              <p>Plan your next journey with TravelGo.</p>
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}

export default FlightBooking;
