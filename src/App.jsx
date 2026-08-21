import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/login";
import Signup from "./pages/Signup";
import Property from "./pages/Property";
import Booking from "./pages/Booking";
import BookingSuccess from "./pages/BookingSuccess";
import HostDashboard from "./pages/HostDashboard";
import GuestDashboard from "./pages/GuestDashboard";
import GuestProfile from "./pages/GuestProfile";
import Account from "./pages/Account";
import AddProperty from "./pages/Addproperty";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/host-login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />

        <Route
          path="/property/:id"
          element={<Property />}
        />

        {/* GUEST BOOKING */}

        <Route
          path="/book/:propertyId"
          element={<Booking />}
        />

        <Route
          path="/booking-success/:bookingId"
          element={<BookingSuccess />}
        />

        <Route
          path="/invoice/:bookingId"
          element={<BookingSuccess />}
        />

        <Route
          path="/guest-dashboard"
          element={<GuestDashboard />}
        />

        <Route
          path="/guest-profile"
          element={<GuestProfile />}
        />

        <Route
          path="/profile"
          element={<GuestProfile />}
        />

        <Route
          path="/account"
          element={<Account />}
        />

        {/* HOST */}

        <Route
          path="/host-dashboard"
          element={<HostDashboard />}
        />

        <Route
          path="/add-property"
          element={<AddProperty />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;