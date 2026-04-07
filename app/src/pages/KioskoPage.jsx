import { useParams } from "react-router-dom";
import KioskoPanel from "../features/turnero/components/KioskoPanel/KioskoPanel";

export default function KioskoPage(){
    const { area } = useParams();
    return <KioskoPanel area={area} />;
}