import { useParams } from "react-router-dom";
import Turnos from "../features/sala-espera/components/turnos/TurnosGeneral";

export default function TurnosPage({ area: areaProp }){
    const { area: areaParam } = useParams();
    const area = areaParam || areaProp || 'triaje';
    return <Turnos area={area} />
}