
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../member1/context/useAuth";
import { collaborationApi, paymentApi } from "./member4Api";
import "./member4.css";

export default function PaymentsPage() {
  const { user } = useAuth();
  const isBrand = user?.role === "BRAND";

  const [payments, setPayments] = useState([]);
  const [collaborations, setCollaborations] = useState([]);
  const [collaborationId, setCollaborationId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getList = (response, key) => {
    const data = response.data?.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.[key])) return data[key];

    return [];
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const paymentResponse = isBrand
        ? await paymentApi.getBrand()
        : await paymentApi.getCreator();

      setPayments(getList(paymentResponse, "payments"));

      if (isBrand) {
        const collaborationResponse =
          await collaborationApi.getBrand();

        const list = getList(
          collaborationResponse,
          "collaborations"
        );

        setCollaborations(
          list.filter((item) => item.status === "ACTIVE")
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load payment information."
      );
    } finally {
      setLoading(false);
    }
  }, [isBrand]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePayment = async (event) => {
    event.preventDefault();

    if (!collaborationId || !amount || Number(amount) <= 0) {
      setError("Please enter valid payment details.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      await paymentApi.create(
        collaborationId,
        Number(amount),
        paymentMethod
      );

      setAmount("");
      setCollaborationId("");
      setSuccess("Payment record created successfully!");

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create payment record."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="m4-page">
      <header className="m4-heading">
        <div>
          <span className="m4-eyebrow">BRANDIT WORKSPACE</span>
          <h1>Payments</h1>
          <p>Manage and track your collaboration payments.</p>
        </div>

        <button
          className="m4-btn-secondary"
          type="button"
          onClick={loadData}
          disabled={loading}
        >
          Refresh
        </button>
      </header>

      {error && <div className="m4-error">{error}</div>}
      {success && <div className="m4-success">{success}</div>}

      {isBrand && (
        <form className="m4-create-form" onSubmit={handlePayment}>
          <h2>Create payment record</h2>
          <p>
            Select an active collaboration and enter the payment details.
          </p>

          <div className="m4-payment-form-grid">
            <label>
              Collaboration
              <select
                value={collaborationId}
                onChange={(event) =>
                  setCollaborationId(event.target.value)
                }
                required
              >
                <option value="">Select collaboration</option>

                {collaborations.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title || "Untitled Collaboration"}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Amount (INR)
              <input
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="Enter amount"
                required
              />
            </label>

            <label>
              Payment method
              <select
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(event.target.value)
                }
              >
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="NET_BANKING">Net Banking</option>
                <option value="OTHER">Other</option>
              </select>
            </label>
          </div>

          <button
            className="m4-btn-primary"
            type="submit"
            disabled={creating || collaborations.length === 0}
          >
            {creating ? "Creating..." : "Create payment record"}
          </button>

          {collaborations.length === 0 && (
            <p className="m4-payment-note">
              No active collaborations available for payment.
            </p>
          )}
        </form>
      )}

      <section className="m4-section">
        <div className="m4-section-heading">
          <h2>{isBrand ? "Payment history" : "Received payments"}</h2>
          <span>{payments.length} records</span>
        </div>

        {loading ? (
          <div className="m4-empty-card">
            Loading payment records...
          </div>
        ) : payments.length === 0 ? (
          <div className="m4-empty-card">
            <h3>No payment records yet</h3>
            <p>Your payment history will appear here.</p>
          </div>
        ) : (
          <div className="m4-payment-grid">
            {payments.map((payment) => (
              <article className="m4-payment-card" key={payment._id}>
                <div className="m4-card-top">
                  <span className="m4-card-label">PAYMENT RECORD</span>
                  <span
                    className={`m4-status ${
                      payment.status?.toLowerCase() || ""
                    }`}
                  >
                    {payment.status || "UNKNOWN"}
                  </span>
                </div>

                <h3>
                  {payment.currency || "INR"}{" "}
                  {payment.amount ?? "Not specified"}
                </h3>

                <div className="m4-card-details">
                  <span>Payment method</span>
                  <strong>
                    {payment.paymentMethod || "Not specified"}
                  </strong>

                  <span>Transaction ID</span>
                  <strong>
                    {payment.transactionId || "Not available"}
                  </strong>

                  <span>Created</span>
                  <strong>
                    {payment.createdAt
                      ? new Date(payment.createdAt).toLocaleDateString()
                      : "Not available"}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
