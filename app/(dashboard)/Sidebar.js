"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  FaCircle,
  FaHouseUser,
  FaAppStoreIos,
  FaCommentAlt,
  FaAdversal,
  FaDochub,
  FaBaby,
  FaClone,
  FaServicestack,
  FaClipboardList,
  FaQuestionCircle,
  FaInstalod,
  FaDiceD6,
  FaEnvelopeOpenText,
  FaCalendar,
  FaRegUser,
  FaPhotoVideo,
  FaPoll,
  FaHiking,
  FaMoneyCheck,
  FaPlaneDeparture,
} from "react-icons/fa";
import NavItem from "./dashboard/components/NavItems";

function Sidebar() {
  const [menu, setMenu] = useState([]);
  const [officeName, setofficeName] = useState("");

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKLINK}/dashboard/office/list`,
        {
          withCredentials: true,
        },
      );
      setMenu(res.data.data.enabled_services);
      setofficeName(res.data.data.name);
    } catch (error) {
      console.error("Error fetching menus:", error);
    }
  };

  return (
    <aside className="main-sidebar sidebar-dark-primary elevation-5">
      <a href="" className="brand-link">
        <span className="brand-text font-weight-normal text-centar">
          DASHBOARD
        </span>
      </a>

      <div className="sidebar">
        <div className="user-panel mt-3 pb-3 mb-3 d-flex">
          <div className="info">
            <a className="d-block">
              <font color="white">{officeName}</font>
            </a>
          </div>
          <div className="image">
            <img
              src="/avater.png"
              className="img-circle elevation-2"
              alt="User Image"
              width={50}
              height={50}
            />
          </div>
        </div>

        <nav className="mt-2">
          <ul
            className="nav nav-pills nav-sidebar flex-column"
            data-widget="treeview"
            role="menu"
          >
            <NavItem
              href="/dashboard/offices"
              icon={FaHouseUser}
              text="Office Details"
            />
            {menu?.includes("about") && (
              <NavItem
                href="/dashboard/aboutus"
                icon={FaAppStoreIos}
                text="About Us"
              />
            )}

            {menu?.includes("gallery") && (
              <NavItem
                href="/dashboard/galleryform"
                icon={FaClone}
                text="Gallery"
              />
            )}

            <NavItem
              href="/dashboard/packages"
              icon={FaHiking}
              text="Tour Packages"
            />

            <NavItem
              href="/dashboard/departures"
              icon={FaPlaneDeparture}
              text="Departures"
            />

            <NavItem
              href="/dashboard/enquiry"
              icon={FaEnvelopeOpenText}
              text="Enquiries"
            />

            <NavItem
              href="/dashboard/contactus"
              icon={FaClipboardList}
              text="Contact"
            />

            <NavItem
              href="/dashboard/bank"
              icon={FaMoneyCheck}
              text="Bank Details"
            />
            <NavItem
              href="/dashboard/sociallink"
              icon={FaInstalod}
              text="Social Link"
            />
            <li className="nav-item d-none">
              <Link href="/dashboard/usermasterpage" className="nav-link">
                <FaCircle className="nav-icon" />
                <p>User Master Page</p>
              </Link>
            </li>

            <li className="nav-item d-none">
              <Link href="/dashboard/addrecipentform" className="nav-link">
                <FaCircle className="nav-icon" />
                <p>Add Recipient </p>
              </Link>
            </li>
            <li className="nav-item d-none">
              <Link href="/dashboard/sendsms" className="nav-link">
                <FaCircle className="nav-icon" />
                <p>Send Sms </p>
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
