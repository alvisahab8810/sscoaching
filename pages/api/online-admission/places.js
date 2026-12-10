// Address dropdowns: ?           -> { states }
//                    ?state=X     -> { districts }
//                    ?state=X&district=Y -> { places } (post-office areas)
import { places } from "@/lib/onlineAdmission/centres";
import { route } from "@/lib/onlineAdmission/server";

export default route({
  async GET(req, res) {
    res.setHeader("Cache-Control", "public, max-age=86400");
    const state = String(req.query.state || "").slice(0, 80);
    const district = String(req.query.district || "").slice(0, 80);
    return places(state, district);
  },
});
