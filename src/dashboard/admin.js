import "./admin.scss";
import DealPage from "../../../bpl-tools/Admin/DealPage";
import App from "./Components/App";
import { dashboardInfo, dealPageInfo } from "./utils/data";

// Reads the JSON printed on the container, renders into it, then removes the attribute
const mount = (id, render) => {
  const el = document.getElementById(id);
  if (!el) return;

  let info = {};
  try {
    const raw = el.dataset.info;
    if (raw && raw !== "undefined" && raw !== "") {
      info = JSON.parse(raw);
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn("HTML5 Video Player: Invalid data JSON", e);
  }

  ReactDOM.createRoot(el).render(render(info));

  el.removeAttribute("data-info");
};

document.addEventListener("DOMContentLoaded", () => {
  mount("h5vpAdminDashboard", (info) => <App {...dashboardInfo(info)} />);

  // The sale page, shown under its own submenu while a sale runs
  mount("h5vpDeal", (info) => <DealPage {...dealPageInfo(info)} />);
});
