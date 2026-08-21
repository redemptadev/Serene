import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CreditCard, Users } from "lucide-react";
import { supabase } from "../lib/supabase";

function Booking() {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    guests: "1",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBookingDetails() {
      const [{ data: sessionData }, { data: propertyData, error: propertyError }] =
        await Promise.all([
          supabase.auth.getSession(),
          supabase.from("properties").select("*").eq("id", propertyId).single(),
        ]);

      const currentUser = sessionData?.session?.user;
      if (!currentUser) {
        navigate(`/login?redirect=${encodeURIComponent(`/book/${propertyId}`)}`, { replace: true });
        return;
      }

      if (propertyError) {
        setError(propertyError.message || "Unable to load this property.");
      }

      setProperty(propertyData);
      setForm((previous) => ({
        ...previous,
        fullName: currentUser.user_metadata?.full_name || "",
        email: currentUser.email || "",
        phone: currentUser.phone || currentUser.user_metadata?.phone || "",
      }));
      setLoading(false);
    }

    if (propertyId) loadBookingDetails();
  }, [navigate, propertyId]);

  function handleChange(event) {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const currentUser = sessionData?.session?.user;
      if (!currentUser) throw new Error("Please sign in before booking.");
      if (!form.checkIn || !form.checkOut) throw new Error("Choose your check-in and check-out dates.");
      if (new Date(form.checkOut) <= new Date(form.checkIn)) throw new Error("Check-out must be after check-in.");
      if (new Date(`${form.checkIn}T00:00:00`) < new Date(new Date().setHours(0, 0, 0, 0))) {
        throw new Error("Check-in cannot be in the past.");
      }

      const totalAmount = Number(property.price || 0);
      const depositPaid = Number(property.deposit || 0);
      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .insert({
          property_id: property.id,
          guest_id: currentUser.id,
          guest: Number(form.guests),
          check_in: form.checkIn,
          check_out: form.checkOut,
          total_amount: totalAmount,
          deposit_paid: depositPaid,
          amount_paid: depositPaid,
          balance: Math.max(totalAmount - depositPaid, 0),
          status: "pending",
        })
        .select("id")
        .single();

      if (bookingError) throw bookingError;

      // Keep the profile tied to auth.users so guest and host queries share one ID.
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: currentUser.id,
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        role: "guest",
      }, { onConflict: "id" });

      if (profileError) {
        throw profileError;
      }

      const stkUrl = import.meta.env.VITE_MPESA_STK_URL ||
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mpesa-stk-push`;
      if (!stkUrl || !form.phone.trim()) {
        throw new Error("M-Pesa payment is not configured.");
      }

      const stkResponse = await fetch(stkUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
            Authorization: `Bearer ${sessionData.session?.access_token || ""}`,
          },
          body: JSON.stringify({ bookingId: booking.id, phone: form.phone.trim(), amount: depositPaid }),
      });
      const stkResult = await stkResponse.json().catch(() => ({}));
      if (!stkResponse.ok || stkResult.success === false || stkResult.ResponseCode && stkResult.ResponseCode !== "0") {
        const details = stkResult.details?.errorMessage || stkResult.details?.error || "";
        throw new Error(stkResult.error || details || "Unable to start the M-Pesa payment prompt.");
      }

      navigate(`/invoice/${booking.id}`, { replace: true });
    } catch (err) {
      console.error("BOOKING ERROR:", err);
      setError(err.message || "Unable to create your booking.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="property-not-found"><div><h2>Preparing your booking...</h2><p>Please wait a moment.</p></div></div>;
  if (!property) return <div className="property-not-found"><div><h2>Property not found</h2><p>{error}</p><Link to="/">Back to stays</Link></div></div>;

  return (
    <div className="property-page">
      <header className="property-header">
        <Link to={`/property/${property.id}`} className="back-home"><ArrowLeft size={16} /> Back to stay</Link>
      </header>
      <main className="add-property-main">
        <div className="add-property-heading"><div className="section-label">RESERVE YOUR STAY</div><h1>Almost there,<br /><em>{property.name}.</em></h1><p>Complete your details and confirm your coastal escape.</p></div>
        {error && <div className="auth-error">{error}</div>}
        <form className="auth-card" onSubmit={handleSubmit} style={{ maxWidth: "760px", margin: "0 auto" }}>
          <div className="booking-card"><h2>Guest details</h2>
            <div className="guest-details-grid">
              <label>Full name<input name="fullName" value={form.fullName} onChange={handleChange} required /></label>
              <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
              <label className="guest-details-full">Phone number<input name="phone" value={form.phone} onChange={handleChange} placeholder="254712345678" required /></label>
              <label>Check-in<input type="date" name="checkIn" value={form.checkIn} onChange={handleChange} required /></label>
              <label>Check-out<input type="date" name="checkOut" value={form.checkOut} onChange={handleChange} required /></label>
              <label className="guest-details-full"><span><Users size={16} /> Guests</span><select name="guests" value={form.guests} onChange={handleChange}>{Array.from({ length: Number(property.guests || 1) }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label>
            </div>
          </div>
          <div className="booking-card"><h2>Payment summary</h2><div className="deposit-info"><span>Total</span><strong>KSh {Number(property.price || 0).toLocaleString()}</strong></div><div className="deposit-info"><span>Deposit due now</span><strong>KSh {Number(property.deposit || 0).toLocaleString()}</strong></div><p><CreditCard size={16} /> M-Pesa payment prompt will be sent to your phone.</p><button className="auth-submit" type="submit" disabled={saving}>{saving ? "Creating booking..." : "Confirm and pay"}</button></div>
        </form>
      </main>
    </div>
  );
}

export default Booking;
