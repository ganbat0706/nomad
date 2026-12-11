package util

import (
	"regexp"
	"strings"
)

// routeByRe is a route's "by …" at its end: "by ROAD" / "by RAIL", or
// (2026-11-19) the Mode's name — "by Full truck", "by Sea + rail" ….
var routeByRe = regexp.MustCompile(`(?i)\s+by\s+([^→]*?)\s*$`)

// RouteStrip is the route without its "by …": "Busan/KR → Ulaanbaatar/MN".
func RouteStrip(route string) string {
	return routeByRe.ReplaceAllString(strings.TrimSpace(route), "")
}

// RouteMode is the route's main mode, ROAD or RAIL: "by ROAD" / "by RAIL", or
// a Mode's name by its last leg ("Full truck", "Sea + truck" → ROAD; "Full
// rail", "Sea + rail" → RAIL); "" when the route has none.
func RouteMode(route string) string {
	m := routeByRe.FindStringSubmatch(strings.TrimSpace(route))
	if m == nil {
		return ""
	}
	x := strings.ToLower(strings.TrimSpace(m[1]))
	switch {
	case x == "road" || x == "rail":
		return strings.ToUpper(x)
	case strings.HasSuffix(x, "rail"):
		return "RAIL"
	case strings.HasSuffix(x, "truck") || strings.HasSuffix(x, "road"):
		return "ROAD"
	}
	return ""
}
