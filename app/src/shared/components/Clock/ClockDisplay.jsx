import { useClock } from "../../hooks/useClock";
import { Clock } from "lucide-react";
import "./Clock.css";

function ClockDisplay() {
  const { time, date } = useClock();
  return (
    <div className="clock">
      <div className="clock__time">
        <Clock className="clock__icon"/>
        <span className="clock__digits">{time}</span>
      </div>
      <div className="clock__date">
        {date}
      </div>
    </div>
  );
}

export default ClockDisplay;