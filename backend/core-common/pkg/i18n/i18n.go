// Package i18n keeps the messages the API answers with in English and
// Chinese; the caller's Accept-Language picks one ("zh…" Chinese, both
// languages "English / 中文", anything else English — MLW and other
// third parties get English).
package i18n

import (
	"errors"
	"fmt"
	"strings"
)

// Text is a message in English and Chinese. It is an error too, so a
// service can return it and the response shows it in the caller's language.
type Text struct {
	En string
	Zh string
}

// T is a message in English and Chinese.
func T(en, zh string) Text { return Text{En: en, Zh: zh} }

// Tf formats both languages with the same arguments.
func Tf(en, zh string, args ...any) Text {
	return Text{En: fmt.Sprintf(en, args...), Zh: fmt.Sprintf(zh, args...)}
}

// IsZero says the message is empty (a check that found nothing wrong).
func (t Text) IsZero() bool { return t.En == "" && t.Zh == "" }

// Error is the English text.
func (t Text) Error() string { return t.En }

// String is the English text.
func (t Text) String() string { return t.En }

// With appends s (a value, a third party's own words) to both languages.
func (t Text) With(s string) Text { return Text{En: t.En + s, Zh: t.Zh + s} }

// Wrap puts prefix before err: both languages when err is a Text, else
// err's own words (a third party's message) after each prefix.
func Wrap(prefix Text, err error) Text {
	if err == nil {
		return prefix
	}
	var t Text
	if errors.As(err, &t) {
		return Text{En: prefix.En + t.En, Zh: prefix.Zh + t.Zh}
	}
	return prefix.With(err.Error())
}

// In is the text in lang ("en", "zh" or "both").
func (t Text) In(lang string) string {
	switch {
	case lang == "zh" && t.Zh != "":
		return t.Zh
	case lang == "both" && t.Zh != "" && t.Zh != t.En:
		return t.En + " / " + t.Zh
	}
	return t.En
}

// Lang is the language of an Accept-Language header: "zh", "both" (English
// and Chinese, e.g. "en, zh") or "en".
func Lang(accept string) string {
	a := strings.ToLower(accept)
	zh, en := strings.Contains(a, "zh"), strings.Contains(a, "en")
	switch {
	case zh && en:
		return "both"
	case zh && strings.HasPrefix(strings.TrimSpace(a), "zh"):
		return "zh"
	}
	return "en"
}

// Msg is v in lang: a Text (or an error that is one) in that language,
// any other error its message, a string as it is.
func Msg(lang string, v any) string {
	switch m := v.(type) {
	case nil:
		return ""
	case Text:
		return m.In(lang)
	case *Text:
		return m.In(lang)
	case error:
		var t Text
		if errors.As(m, &t) {
			return t.In(lang)
		}
		return m.Error()
	case string:
		return m
	case fmt.Stringer:
		return m.String()
	}
	return fmt.Sprint(v)
}
