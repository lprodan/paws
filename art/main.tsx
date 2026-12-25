import {createRoot} from "react-dom/client";
import SkyArt from "./SkyArt";

createRoot(document.getElementById('root')!).render(<>
    <SkyArt time="day" />
    <SkyArt time="night" />
</>)
