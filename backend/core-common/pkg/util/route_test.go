package util

import "testing"

func TestRouteByMode(t *testing.T) {
	for _, c := range []struct{ in, strip, mode string }{
		{"Busan/KR → Ulaanbaatar/MN by ROAD", "Busan/KR → Ulaanbaatar/MN", "ROAD"},
		{"Nagoya → Tianjin → Zamyn-Uud by RAIL", "Nagoya → Tianjin → Zamyn-Uud", "RAIL"},
		{"Busan/KR → Ulaanbaatar/MN by Full truck", "Busan/KR → Ulaanbaatar/MN", "ROAD"},
		{"Busan/KR → Zamyn-Uud/MN by Full rail", "Busan/KR → Zamyn-Uud/MN", "RAIL"},
		{"Busan/KR → Erlian/CN by Sea + truck", "Busan/KR → Erlian/CN", "ROAD"},
		{"Busan/KR → Erlian/CN by Sea + rail", "Busan/KR → Erlian/CN", "RAIL"},
		{"Busan/KR → Ulaanbaatar/MN", "Busan/KR → Ulaanbaatar/MN", ""},
		{"Abby/US → Ulaanbaatar/MN", "Abby/US → Ulaanbaatar/MN", ""},
		{"", "", ""},
	} {
		if s, m := RouteStrip(c.in), RouteMode(c.in); s != c.strip || m != c.mode {
			t.Errorf("%q: strip %q mode %q, want %q %q", c.in, s, m, c.strip, c.mode)
		}
	}
}
