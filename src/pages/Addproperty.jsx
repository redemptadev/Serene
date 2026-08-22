import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Save, Building2 } from "lucide-react";
import { supabase } from "../lib/supabase";

function AddProperty() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editId = searchParams.get("edit");
  const isEditing = Boolean(editId);

  const [loading, setLoading] = useState(false);
  const [loadingProperty, setLoadingProperty] = useState(isEditing);
  const [error, setError] = useState("");

  const [property, setProperty] = useState({
    name: "",
    location: "",
    description: "",
    price: "",
    bedrooms: "",
    bathrooms: "",
    guests: "",
    type: "Villa",
    image: "",
    deposit: "",
  });

  useEffect(() => {
    if (isEditing) {
      // eslint-disable-next-line react-hooks/immutability
      loadProperty();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId]);

  async function loadProperty() {
    try {
      setLoadingProperty(true);
      setError("");

      const { data, error: propertyError } = await supabase
        .from("properties")
        .select("*")
        .eq("id", editId)
        .single();

      if (propertyError) {
        throw propertyError;
      }

      setProperty({
        name: data.name || "",
        location: data.location || "",
        description: data.description || "",
        price: data.price || "",
        bedrooms: data.bedrooms || "",
        bathrooms: data.bathrooms || "",
        guests: data.guests || "",
        type: data.type || "Villa",
        image: data.image || "",
        deposit: data.deposit || "",
      });
    } catch (err) {
      console.error("LOAD PROPERTY ERROR:", err);
      setError(
        err.message || "Unable to load this property."
      );
    } finally {
      setLoadingProperty(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setProperty((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const currentUser = sessionData?.session?.user;

      if (!currentUser) {
        navigate(
          `/login?redirect=${encodeURIComponent(
            isEditing
              ? `/add-property?edit=${editId}`
              : "/add-property"
          )}`
        );
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", currentUser.id)
          .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      if (profile?.role?.toLowerCase() !== "host") {
        throw new Error(
          "Only host accounts can add or edit properties."
        );
      }

      const propertyData = {
        name: property.name.trim(),
        location: property.location.trim(),
        description: property.description.trim(),
        price: Number(property.price),
        bedrooms: Number(property.bedrooms),
        bathrooms: Number(property.bathrooms),
        guests: Number(property.guests),
        type: property.type,
        image: property.image.trim(),
        deposit: Number(property.deposit || 0),
      };

      if (isEditing) {
        const {
          error: updateError,
        } = await supabase
          .from("properties")
          .update(propertyData)
          .eq("id", editId)
          .eq("host_id", currentUser.id);

        if (updateError) {
          throw updateError;
        }
      } else {
        const {
          error: insertError,
        } = await supabase
          .from("properties")
          .insert([
            {
              ...propertyData,
              host_id: currentUser.id,
            },
          ]);

        if (insertError) {
          throw insertError;
        }
      }

      navigate("/host-dashboard");
    } catch (err) {
      console.error("SAVE PROPERTY ERROR:", err);

      setError(
        err.message ||
          "Unable to save the property."
      );
    } finally {
      setLoading(false);
    }
  }

  if (loadingProperty) {
    return (
      <div className="property-not-found">
        <div>
          <h2>Loading property...</h2>
          <p>Please wait a moment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="property-page">
      <header className="property-header">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <span>≈</span>
            <span>≈</span>
            <span>≈</span>
          </div>

          <div>
            <div className="brand-name">
              Find My BnB Kilifi
            </div>

            <div className="brand-subtitle">
              HOST PORTAL
            </div>
          </div>
        </Link>

        <Link
          to="/host-dashboard"
          className="back-home"
          style={{
            textDecoration: "none",
          }}
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>
      </header>

      <main className="add-property-main">
        <div className="add-property-heading">
          <div className="section-label">
            {isEditing
              ? "EDIT PROPERTY"
              : "NEW PROPERTY"}
          </div>

          <h1>
            {isEditing ? (
              <>
                Update your
                <br />
                <em>property.</em>
              </>
            ) : (
              <>
                Add a new
                <br />
                <em>stay.</em>
              </>
            )}
          </h1>

          <p>
            {isEditing
              ? "Update the details of your Find My BnB Kilifi property."
              : "Add your BnB details so guests can discover and book your stay."}
          </p>
        </div>

        {error && (
          <div
            className="auth-error"
            style={{
              marginBottom: "25px",
            }}
          >
            {error}
          </div>
        )}

        <form
          className="property-form"
          onSubmit={handleSubmit}
        >
          <div className="form-section">
            <h2>Property details</h2>

            <div className="form-grid">
              <div className="form-field full">
                <label>PROPERTY NAME</label>

                <div className="auth-input">
                  <Building2 size={18} />

                  <input
                    type="text"
                    name="name"
                    value={property.name}
                    onChange={handleChange}
                    placeholder="e.g. Ocean Breeze Villa"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label>LOCATION</label>

                <div className="auth-input">
                  <input
                    type="text"
                    name="location"
                    value={property.location}
                    onChange={handleChange}
                    placeholder="e.g. Kilifi, Kenya"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label>PROPERTY TYPE</label>

                <div className="auth-input">
                  <select
                    name="type"
                    value={property.type}
                    onChange={handleChange}
                    required
                  >
                    <option value="Villa">
                      Villa
                    </option>

                    <option value="Apartment">
                      Apartment
                    </option>

                    <option value="Cottage">
                      Cottage
                    </option>

                    <option value="House">
                      House
                    </option>

                    <option value="BnB">
                      BnB
                    </option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>PRICE PER NIGHT</label>

                <div className="auth-input">
                  <input
                    type="number"
                    name="price"
                    value={property.price}
                    onChange={handleChange}
                    placeholder="5000"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label>REQUIRED DEPOSIT</label>

                <div className="auth-input">
                  <input
                    type="number"
                    name="deposit"
                    value={property.deposit}
                    onChange={handleChange}
                    placeholder="2000"
                    min="0"
                  />
                </div>
              </div>

              <div className="form-field">
                <label>BEDROOMS</label>

                <div className="auth-input">
                  <input
                    type="number"
                    name="bedrooms"
                    value={property.bedrooms}
                    onChange={handleChange}
                    placeholder="3"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label>BATHROOMS</label>

                <div className="auth-input">
                  <input
                    type="number"
                    name="bathrooms"
                    value={property.bathrooms}
                    onChange={handleChange}
                    placeholder="2"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label>MAXIMUM GUESTS</label>

                <div className="auth-input">
                  <input
                    type="number"
                    name="guests"
                    value={property.guests}
                    onChange={handleChange}
                    placeholder="6"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-field full">
                <label>PROPERTY IMAGE URL</label>

                <div className="auth-input">
                  <input
                    type="url"
                    name="image"
                    value={property.image}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="form-field full">
                <label>DESCRIPTION</label>

                <textarea
                  name="description"
                  value={property.description}
                  onChange={handleChange}
                  placeholder="Describe the property, its amenities and what makes it special..."
                  rows="6"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            <Save size={17} />

            {loading
              ? "Saving..."
              : isEditing
              ? "Update property"
              : "Save property"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default AddProperty;