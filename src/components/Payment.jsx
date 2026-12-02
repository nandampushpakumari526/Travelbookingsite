import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Payment.css";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.booking;

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [processing, setProcessing] = useState(false);

  if (!booking) {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <h2>Booking details not found</h2>
          <p>Please return to the bus booking page and try again.</p>
          <button
            onClick={() => navigate("/bus-booking")}
            className="payment-primary-btn"
          >
            Back to Bus Booking
          </button>
        </div>
      </div>
    );
  }

  function handlePayment(success) {
    if (processing || paymentStatus === "success") return;

    setProcessing(true);
    setPaymentStatus("");

    // Simulate payment processing
    setTimeout(() => {
      if (success) {
        try {
          const storedBookings = JSON.parse(
            localStorage.getItem("travelgoBookings") || "[]"
          );

          const oldBookings = Array.isArray(storedBookings)
            ? storedBookings
            : [];

          const paidBooking = {
            ...booking,
            status: "Booked",
            paymentStatus: "Paid",
            paymentMethod,
            paymentId: "DEMO" + Date.now(),
            paymentDate: new Date().toLocaleString()
          };

          localStorage.setItem(
            "travelgoBookings",
            JSON.stringify([...oldBookings, paidBooking])
          );

          window.dispatchEvent(
            new Event("travelgoBookingsUpdated")
          );

          setPaymentStatus("success");

          setTimeout(() => {
            navigate("/my-bookings");
          }, 1200);
        } catch (error) {
          console.error("Payment save error:", error);
          setPaymentStatus("error");
        }
      } else {
        setPaymentStatus("failed");
      }

      setProcessing(false);
    }, 1200);
  }

  return (
    <div className="payment-page">
      <div className="payment-card">
        <div className="payment-heading">
          <span className="payment-eyebrow">TRAVELGO SECURE CHECKOUT</span>
          <h2>Complete Your Payment</h2>
          <p>Review your booking and select a demo payment method.</p>
        </div>

        <div className="payment-summary">
          <h3>Booking Summary</h3>

          <div className="payment-summary-row">
            <span>Booking ID</span>
            <strong>{booking.bookingId}</strong>
          </div>

          <div className="payment-summary-row">
            <span>Journey</span>
            <strong>{booking.route}</strong>
          </div>

          <div className="payment-summary-row">
            <span>Journey Date</span>
            <strong>{booking.date}</strong>
          </div>

          <div className="payment-summary-row">
            <span>Bus</span>
            <strong>{booking.service}</strong>
          </div>

          <div className="payment-summary-row">
            <span>Travelers</span>
            <strong>{booking.travelers}</strong>
          </div>

          <div className="payment-total">
            <span>Total Amount</span>
            <strong>
              ₹{Number(booking.amount).toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        <div className="payment-method-section">
          <h3>Select Payment Method</h3>

          {["UPI", "Credit / Debit Card", "Net Banking"].map((method) => (
            <label className="payment-method" key={method}>
              <input
                type="radio"
                name="paymentMethod"
                value={method}
                checked={paymentMethod === method}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <span>{method}</span>
            </label>
          ))}
        </div>

        {paymentStatus === "success" && (
          <div className="payment-message payment-success">
            <span>✓</span>
            <div>
              <strong>Payment Successful!</strong>
              <p>Your booking is confirmed. Redirecting to My Bookings...</p>
            </div>
          </div>
        )}

        {paymentStatus === "failed" && (
          <div className="payment-message payment-failed">
            <span>✕</span>
            <div>
              <strong>Payment Failed</strong>
              <p>Your booking has not been saved. Please try again.</p>
            </div>
          </div>
        )}

        {paymentStatus === "error" && (
          <div className="payment-message payment-failed">
            <span>!</span>
            <div>
              <strong>Unable to complete payment</strong>
              <p>Please try again.</p>
            </div>
          </div>
        )}

        <div className="demo-payment-note">
          This is a demo payment page. No real money will be charged.
        </div>

        <div className="payment-buttons">
          <button
            type="button"
            className="payment-success-btn"
            disabled={processing || paymentStatus === "success"}
            onClick={() => handlePayment(true)}
          >
            {processing ? "Processing..." : "✓ Simulate Successful Payment"}
          </button>

          <button
            type="button"
            className="payment-failure-btn"
            disabled={processing || paymentStatus === "success"}
            onClick={() => handlePayment(false)}
          >
            Simulate Failed Payment
          </button>

          <button
            type="button"
            className="payment-back-btn"
            disabled={processing || paymentStatus === "success"}
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}

export default Payment;