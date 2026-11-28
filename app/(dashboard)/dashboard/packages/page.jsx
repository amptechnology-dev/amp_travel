"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import swal from "sweetalert";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  place: "",
  duration: "",
  persons: "",
  discount: 0,
  image: null,
};

const emptyExtras = {
  region: "",
  country: "",
  rating: "",
  reviews_count: "",
  departure_airport: "",
  report_before_hours: "",
  highlights: "",
  inclusions: "",
  exclusions: "",
  itinerary: "",
  stops: "",
  addons: "",
  cancellation: "",
  good_to_know: "",
  neg_enabled: false,
  neg_floor: "",
  activities: "",
  hotels: "",
};

const lines = (s) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
const cols = (s) => lines(s).map((l) => l.split("|").map((x) => x.trim()));

function Page() {
  const [galleryDetails, setGalleryDetails] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [showForm, setShowForm] = useState(true);
  const [editIndex, setEditIndex] = useState(null);
  const [error, setError] = useState(null);

  const [extras, setExtras] = useState(emptyExtras);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [keptGallery, setKeptGallery] = useState([]);
  const [galleryKey, setGalleryKey] = useState(0); // file input খালি করার জন্য
  const [imageKey, setImageKey] = useState(0); // main image input খালি করার জন্য

  const handleExtras = (e) => {
    const { name, value, type, checked } = e.target;
    setExtras((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  // Fetch package details on mount
  useEffect(() => {
    fetchPackageDetails();
  }, []);

  const fetchPackageDetails = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/package/list`,
        { withCredentials: true },
      );
      setGalleryDetails(response.data.data);
      setError(null);
    } catch (error) {
      console.error("Error fetching gallery details:", error);
      setError("Error fetching gallery details");
    }
  };

  const handleChange = (event) => {
    const { name, value, files } = event.target;
    const newValue = name === "image" ? files[0] : value.trimStart();
    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: newValue,
    }));
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setExtras(emptyExtras);
    setGalleryFiles([]);
    setKeptGallery([]);
    setGalleryKey((k) => k + 1);
    setImageKey((k) => k + 1);
    setEditIndex(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.name === "" || (editIndex === null && !formData.image)) {
      alert("Name and Image are required!");
      return;
    }

    if (formData.image && formData.image.size > 512 * 1024) {
      alert("Image size should be less than 512KB");
      return;
    }

    if (galleryFiles.some((f) => f.size > 512 * 1024)) {
      alert("Each gallery image should be less than 512KB");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("description", formData.description);
    formDataToSend.append("price", formData.price);
    formDataToSend.append("place", formData.place);
    formDataToSend.append("duration", formData.duration);
    formDataToSend.append("persons", formData.persons);
    formDataToSend.append("discount", formData.discount);
    if (formData.image) {
      formDataToSend.append("image", formData.image);
    }

    [
      "region",
      "country",
      "rating",
      "reviews_count",
      "departure_airport",
      "report_before_hours",
    ].forEach((k) => formDataToSend.append(k, extras[k]));

    const payload = {
      highlights: lines(extras.highlights),
      inclusions: lines(extras.inclusions),
      exclusions: lines(extras.exclusions),
      itinerary: lines(extras.itinerary).map((text, i) => ({
        day: i + 1,
        text,
      })),
      stops: cols(extras.stops).map(([name, days, lat, lng]) => ({
        name,
        days,
        lat,
        lng,
      })),
      addons: cols(extras.addons).map(([name, amount]) => ({ name, amount })),
      cancellation_policy: cols(extras.cancellation).map(
        ([label, days, percent]) => ({ label, days, percent }),
      ),
      good_to_know: cols(extras.good_to_know).map(([title, text]) => ({
        title,
        text,
      })),
      negotiation: {
        enabled: extras.neg_enabled,
        floor_percent: extras.neg_floor,
      },
      activities: cols(extras.activities).map(([title, text]) => ({
        title,
        text,
      })),
      hotels: cols(extras.hotels).map(
        ([name, stars, per_night, perks, blurb, map_url]) => ({
          name,
          stars,
          per_night,
          perks: (perks || "")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          blurb,
          map_url,
        }),
      ),
    };
    Object.entries(payload).forEach(([k, v]) =>
      formDataToSend.append(k, JSON.stringify(v)),
    );

    galleryFiles.forEach((f) => formDataToSend.append("gallery", f));
    if (editIndex !== null)
      formDataToSend.append("existing_gallery", JSON.stringify(keptGallery));

    try {
      if (editIndex !== null) {
        await axios.put(
          `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/package/update/${galleryDetails[editIndex]._id}`,
          formDataToSend,
          { withCredentials: true },
        );
        swal("Success", "Package updated successfully!", "success");
      } else {
        await axios.post(
          `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/package/insert`,
          formDataToSend,
          { withCredentials: true },
        );
        swal("Success", "New Package added successfully!", "success");
      }
      fetchPackageDetails();
      resetForm();
    } catch (error) {
      console.error("Error:", error);
      swal({
        icon: "error",
        title: "Oops...",
        text: "Something went wrong!",
        footer: "Please try again later.",
      });
    }
  };

  const handleDelete = async (id) => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this item!",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    }).then(async (willDelete) => {
      if (willDelete) {
        try {
          await axios.delete(
            `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/package/delete/${id}`,
            { withCredentials: true },
          );
          fetchPackageDetails();
          setError(null);
          swal("Deleted Successfully!", {
            icon: "success",
          });
        } catch (error) {
          console.error("Error deleting package:", error);
          setError("Error deleting package");
        }
      }
    });
  };

  const handleEdit = (index) => {
    window.scrollTo(0, 0);
    const p = galleryDetails[index];
    setFormData({
      name: p.name,
      description: p.description,
      price: p.price,
      place: p.place,
      duration: p.duration,
      persons: p.persons,
      discount: p.discount,
      image: null,
    });
    setExtras({
      region: p.region || "",
      country: p.country || "",
      rating: p.rating ?? "",
      reviews_count: p.reviews_count ?? "",
      departure_airport: p.departure_airport || "",
      report_before_hours: p.report_before_hours ?? "",
      highlights: (p.highlights || []).join("\n"),
      inclusions: (p.inclusions || []).join("\n"),
      exclusions: (p.exclusions || []).join("\n"),
      itinerary: (p.itinerary || []).map((i) => i.text).join("\n"),
      stops: (p.stops || [])
        .map((s) => [s.name, s.days, s.lat, s.lng].join(" | "))
        .join("\n"),
      addons: (p.addons || []).map((a) => `${a.name} | ${a.amount}`).join("\n"),
      cancellation: (p.cancellation_policy || [])
        .map((c) => `${c.label} | ${c.days} | ${c.percent}`)
        .join("\n"),
      good_to_know: (p.good_to_know || [])
        .map((g) => `${g.title} | ${g.text}`)
        .join("\n"),
      neg_enabled: !!p.negotiation?.enabled,
      neg_floor: p.negotiation?.floor_percent ?? "",
      activities: (p.activities || [])
        .map((a) => `${a.title} | ${a.text}`)
        .join("\n"),
      hotels: (p.hotels || [])
        .map((h) =>
          [
            h.name,
            h.stars,
            h.per_night,
            (h.perks || []).join(", "),
            h.blurb,
            h.map_url,
          ].join(" | "),
        )
        .join("\n"),
    });
    setKeptGallery(p.gallery || []);
    setGalleryFiles([]);
    setGalleryKey((k) => k + 1);
    setImageKey((k) => k + 1);
    setEditIndex(index);
    setShowForm(true);
  };

  const toggleForm = () => {
    setShowForm((s) => !s);
    resetForm();
  };

  return (
    <div className="container py-3">
      {error && <div className="alert alert-danger">{error}</div>}
      {showForm && (
        <div>
          <h2 style={{ color: "#007bff" }}>
            {editIndex !== null ? "Edit Packages" : "Add Packages"}
          </h2>
          <form method="post" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>
                Name{" "}
                <span className="font-italic text-sm font-weight-light">
                  (max length: 250 characters)
                </span>{" "}
                <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                className="form-control"
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>
                Description{" "}
                <span className="font-italic text-sm font-weight-light">
                  (max length: 500 characters)
                </span>
              </label>
              <textarea
                className="form-control"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>
            <div className="form-group">
              <label>
                Price
                <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                className="form-control"
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>
                Place
                <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="place"
                value={formData.place}
                className="form-control"
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>
                Image
                <span className="font-italic text-sm font-weight-light">
                  (max size: 512KB, 300px X 200px)
                </span>{" "}
                <span style={{ color: "red" }}>*</span>
              </label>
              <input
                key={imageKey}
                type="file"
                className="form-control"
                name="image"
                onChange={handleChange}
                accept="image/jpg, image/jpeg, image/png"
                required={editIndex === null}
              />
              {editIndex !== null && galleryDetails[editIndex].image && (
                <div className="mt-2">
                  <img
                    src={`${
                      process.env.NEXT_PUBLIC_BACKPUBLIC
                    }/${galleryDetails[editIndex].image.slice(7)}`}
                    alt={`Current ${galleryDetails[editIndex].description}`}
                    style={{ width: "150px", height: "100px" }}
                  />
                  <small className="text-muted">Current Image</small>
                </div>
              )}
            </div>
            <div className="form-group">
              <label>
                Duration
                <span className="font-italic text-sm font-weight-light">
                  (eg: 2 days, 2 Days 1 Night)
                </span>{" "}
                <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="duration"
                value={formData.duration}
                className="form-control"
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>
                Persons
                <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="number"
                name="persons"
                value={formData.persons}
                className="form-control"
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>
                Discount
                <span className="font-italic text-sm font-weight-light">
                  (eg: 10, 20. Will be showed as Percent)
                </span>{" "}
              </label>
              <input
                type="text"
                name="discount"
                value={formData.discount}
                className="form-control"
                onChange={handleChange}
              />
            </div>
            <div className="form-row">
              <div className="form-group col-md-4">
                <label>Region</label>
                <select
                  name="region"
                  className="form-control"
                  value={extras.region}
                  onChange={handleExtras}
                >
                  <option value="">-- none --</option>
                  <option value="south-india">South India</option>
                  <option value="north-india">North India</option>
                  <option value="east-india">East India</option>
                  <option value="west-india">West India</option>
                  <option value="international">International</option>
                </select>
              </div>
              <div className="form-group col-md-4">
                <label>Country</label>
                <input
                  name="country"
                  className="form-control"
                  value={extras.country}
                  onChange={handleExtras}
                />
              </div>
              <div className="form-group col-md-2">
                <label>Rating</label>
                <input
                  type="number"
                  step="0.1"
                  max="5"
                  name="rating"
                  className="form-control"
                  value={extras.rating}
                  onChange={handleExtras}
                />
              </div>
              <div className="form-group col-md-2">
                <label>Reviews</label>
                <input
                  type="number"
                  name="reviews_count"
                  className="form-control"
                  value={extras.reviews_count}
                  onChange={handleExtras}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group col-md-8">
                <label>Departure airport</label>
                <input
                  name="departure_airport"
                  className="form-control"
                  value={extras.departure_airport}
                  onChange={handleExtras}
                />
              </div>
              <div className="form-group col-md-4">
                <label>Report before (hours)</label>
                <input
                  type="number"
                  name="report_before_hours"
                  className="form-control"
                  value={extras.report_before_hours}
                  onChange={handleExtras}
                />
              </div>
            </div>

            {[
              ["highlights", "Card highlights (one per line)"],
              ["inclusions", "Included (one per line)"],
              ["exclusions", "Not included (one per line)"],
              ["itinerary", "Day by day (one line = one day)"],
              ["stops", "Map stops: name | days | lat | lng"],
              ["addons", "Add-ons: name | amount (negative = saving)"],
              ["cancellation", "Cancellation: label | days | percent"],
              ["good_to_know", "Good to know: title | text"],
              ["activities", "Activities: title | description"],
              [
                "hotels",
                "Hotels: name | stars | per night price | perks  | short description | Google Maps link",
              ],
            ].map(([name, label]) => (
              <div className="form-group" key={name}>
                <label>{label}</label>
                <textarea
                  rows={4}
                  name={name}
                  className="form-control"
                  value={extras[name]}
                  onChange={handleExtras}
                />
              </div>
            ))}

            <div className="form-group">
              <label>
                Gallery images{" "}
                <span className="font-italic text-sm font-weight-light">
                  (max 8 new, 512KB each)
                </span>
              </label>
              <input
                key={galleryKey}
                type="file"
                multiple
                className="form-control"
                accept="image/jpg, image/jpeg, image/png"
                onChange={(e) =>
                  setGalleryFiles([...e.target.files].slice(0, 8))
                }
              />
              {keptGallery.length > 0 && (
                <div className="d-flex flex-wrap mt-2">
                  {keptGallery.map((url) => (
                    <div key={url} className="mr-2 mb-2 position-relative">
                      <img
                        src={url}
                        alt=""
                        style={{ width: 100, height: 70, objectFit: "cover" }}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-danger position-absolute"
                        style={{ top: 0, right: 0 }}
                        onClick={() =>
                          setKeptGallery((k) => k.filter((x) => x !== url))
                        }
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-row align-items-end">
              <div className="form-group col-md-4">
                <div className="custom-control custom-checkbox">
                  <input
                    type="checkbox"
                    id="neg"
                    name="neg_enabled"
                    className="custom-control-input"
                    checked={extras.neg_enabled}
                    onChange={handleExtras}
                  />
                  <label htmlFor="neg" className="custom-control-label">
                    Enable &quot;Make us an offer&quot;
                  </label>
                </div>
              </div>
              <div className="form-group col-md-4">
                <label>Lowest acceptable % of list price</label>
                <input
                  type="number"
                  name="neg_floor"
                  className="form-control"
                  value={extras.neg_floor}
                  onChange={handleExtras}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary mr-2">
              {editIndex !== null ? "Update" : "Submit"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={toggleForm}
            >
              Cancel
            </button>
          </form>
          <hr />
        </div>
      )}

      <div>
        <h2 style={{ color: "#007bff" }}>All Packages</h2>
        <table className="table table-responsive">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Place</th>
              <th>Price</th>
              <th>Duration</th>
              <th>Person</th>
              <th>Discount</th>
              <th>Image</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {galleryDetails.map((item, index) => (
              <tr key={item._id}>
                <td>{item.name}</td>
                <td>{item.description}</td>
                <td>{item.place}</td>
                <td>{item.price}</td>
                <td>{item.duration}</td>
                <td>{item.persons}</td>
                <td>{item.discount}%</td>
                <td>
                  <img
                    src={`${item.image}`}
                    alt={`Image of ${item.description}`}
                    style={{ width: "250px", height: "150px" }}
                  />
                </td>
                <td>
                  <div className="d-flex align-self-center">
                    <button
                      className="btn btn-primary mr-2"
                      onClick={() => handleEdit(index)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(item._id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!showForm && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={toggleForm}
          >
            Add Package
          </button>
        )}
      </div>
    </div>
  );
}

export default Page;
