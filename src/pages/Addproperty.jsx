import { useState } from "react";

export default function AddProperty() {
  const [property, setProperty] = useState({
    name: "",
    location: "",
    description: "",
    price: "",
    bedrooms: "",
    bathrooms: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProperty((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Property submitted:", property);

    alert("Property saved successfully!");
  };

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Add New Property
          </h1>

          <p className="mt-2 text-slate-500">
            Add your BnB details to Coastal Haven.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl bg-white p-8 shadow-sm"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Property Name
            </label>

            <input
              type="text"
              name="name"
              value={property.name}
              onChange={handleChange}
              placeholder="e.g. Ocean Breeze Villa"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Location
            </label>

            <input
              type="text"
              name="location"
              value={property.location}
              onChange={handleChange}
              placeholder="e.g. Kilifi, Kenya"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
              name="description"
              value={property.description}
              onChange={handleChange}
              placeholder="Describe the property..."
              rows="5"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Price per Night
              </label>

              <input
                type="number"
                name="price"
                value={property.price}
                onChange={handleChange}
                placeholder="KES"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Bedrooms
              </label>

              <input
                type="number"
                name="bedrooms"
                value={property.bedrooms}
                onChange={handleChange}
                placeholder="3"
                min="1"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Bathrooms
            </label>

            <input
              type="number"
              name="bathrooms"
              value={property.bathrooms}
              onChange={handleChange}
              placeholder="2"
              min="1"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-700 py-3 font-semibold text-white transition hover:bg-blue-800"
          >
            Save Property
          </button>
        </form>
      </div>
    </div>
  );
}