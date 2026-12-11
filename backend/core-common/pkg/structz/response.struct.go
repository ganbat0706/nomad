package structz

// ResponseObj is the body of every response.
type ResponseObj struct {
	ResponseCode bool   `json:"responseCode"`
	ResponseMsg  string `json:"responseMsg"`
	Data         any    `json:"data"`
	Count        int64  `json:"count"`
}
