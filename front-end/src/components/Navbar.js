import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./css/Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [searchTerm, setSearchTerm] = useState("");
  const [autocompleteResults, setAutocompleteResults] = useState([]);
  const [genderFilter, setGenderFilter] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleSearch = (event) => {
    event.preventDefault();
    // The useEffect hook handles the search logic automatically.
    // This function only prevents the default form submission.
  };

  useEffect(() => {
    const fetchAutocompleteResults = async () => {
      if (searchTerm === "" && genderFilter === "") {
        setAutocompleteResults([]);
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:8081/users/search?username=${searchTerm}&gender=${genderFilter}`
        );
        if (response.ok) {
          const data = await response.json();
          setAutocompleteResults(data);
        } else {
          setAutocompleteResults([]);
        }
      } catch (error) {
        console.error(`Fetch error: ${error}`);
        setAutocompleteResults([]);
      }
    };

    fetchAutocompleteResults();
  }, [searchTerm, genderFilter]);

  return (
    <div>
      {user ? (
        <nav className="navbar">
          <Link to="/" className="navbar-brand">
            <img src={require("../assets/Campus.png")} height={"35px"} alt="logo" />
          </Link>
          <div className="nav">
            <div className="search-container">
              <form className="form-inline" onSubmit={handleSearch}>
                <input
                  className="form-control mr-sm-2"
                  type="search"
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                >
                  <option value="">All</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                <button
                  className="btn btn-outline-success my-2 my-sm-0"
                  type="submit"
                >
                  Search
                </button>
              </form>
              {autocompleteResults.length > 0 && (
                <div className="autocomplete-results">
                  {autocompleteResults.map((userResult) => (
                    <div key={userResult.user_id}>
                      <Link className="autocomplete" to={`/profile/${userResult.username}`}>
                        {userResult.username}
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link
              to={`/profile/${user.username}`}
              className="profile-picture-set nav-link"
            >
              {user.profile_picture ? (
                <img
                  src={user.profile_picture}
                  className="nav-profile-picture"
                  alt="profile"
                />
              ) : (
                <img
                  src={require("../assets/placeholder.png")}
                  className="nav-profile-picture"
                  alt="profile"
                />
              )}
              @{user.username}
            </Link>
            <Link to="/" className="nav-link">
              Home
            </Link>
            {user.admin && (
              <Link to="/admin" className="nav-link">
                Admin
              </Link>
            )}
            <a className="nav-link" onClick={handleLogout} style={{cursor: "pointer"}}>
              Logout
            </a>
          </div>
        </nav>
      ) : (
        <nav className="navbar">
          <Link to="/" className="navbar-brand">
              <img src={require("../assets/Campus.png")} height={"35px"} alt="logo" />
          </Link>
          <div className="nav">
            <Link to="/login" className="nav-link">
              Login
            </Link>
            <Link to="/register" className="nav-link">
              Register
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}

export default Navbar;
