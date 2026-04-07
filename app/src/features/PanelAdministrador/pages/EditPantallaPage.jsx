import { useParams, useNavigate } from "react-router-dom";
import ScreenConfigForm from "../components/ScreenConfigForm/ScreenConfigForm";
import { usePantallasAdmin } from "../context/PantallasAdminContext";

export default function EditPantallaPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    pantalla,
    videos,
    areas,
    guardarPantalla,
  } = usePantallasAdmin();

  const selectedPantalla = pantalla.find(
    (item) => String(item.id) === String(id)
  );

  const handleCancel = () => {
    navigate("/admin/pantallas");
  };

  const handleSave = (updatedPantalla) => {
    guardarPantalla(updatedPantalla);
    navigate("/admin/pantallas");
  };

  if (!selectedPantalla) {
    return (
      <div className="screens-admin-page">
        <h1>Pantalla no encontrada</h1>
      </div>
    );
  }

  return (
    <div className="screens-admin-page">
      <ScreenConfigForm
        screen={selectedPantalla}
        videos={videos}
        areas={areas.filter((area) => area !== "Todas")}
        onCancel={handleCancel}
        onSave={handleSave}
      />
    </div>
  );
}
