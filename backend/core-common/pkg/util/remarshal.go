package util

import "encoding/json"

// Remarshal copies v into out through JSON (a struct into a map, say).
func Remarshal(v, out any) error {
	b, err := json.Marshal(v)
	if err != nil {
		return err
	}
	return json.Unmarshal(b, out)
}
