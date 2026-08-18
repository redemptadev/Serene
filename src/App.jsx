import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Property from "./pages/Property";
import Login from "./pages/login";
import HostDashboard from "./pages/HostDashboard";
import AddProperty from "./pages/Addproperty";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/property/:id" element={<Property />} />

        <Route path="/login" element={<Login />} />

        <Route path="/host/dashboard" element={<HostDashboard />} />

        <Route path="/host/add-property" element={<AddProperty />} />

        <Route
          path="*"
          element={
            <div
              style={{
                minHeight: "100vh",
                display: "grid",
                placeItems: "center",
                fontFamily: "DM Sans, sans-serif",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <h1>404</h1>
                <p>Page not found.</p>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;