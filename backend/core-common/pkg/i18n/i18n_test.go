package i18n

import (
	"fmt"
	"testing"
)

func TestMsg(t *testing.T) {
	m := Tf("No order with REF %s", "未找到 REF 为 %s 的订单", "F1")
	for _, c := range [][2]string{{"", "No order with REF F1"}, {"zh-CN,zh;q=0.9", "未找到 REF 为 F1 的订单"},
		{"en, zh", "No order with REF F1 / 未找到 REF 为 F1 的订单"}, {"mn", "No order with REF F1"}} {
		if got := Msg(Lang(c[0]), m); got != c[1] {
			t.Fatalf("%q: %q", c[0], got)
		}
	}
	var err error = m
	if Msg("zh", fmt.Errorf("x: %w", err)) != "未找到 REF 为 F1 的订单" || Msg("zh", fmt.Errorf("plain")) != "plain" || Msg("zh", "s") != "s" {
		t.Fatal("errors")
	}
	if w := Wrap(T("file: ", "文件："), T("not a PDF", "不是 PDF")); w.In("zh") != "文件：不是 PDF" || w.In("en") != "file: not a PDF" {
		t.Fatal(w)
	}
	if w := Wrap(T("MLW: ", "MLW："), fmt.Errorf("Not found")); w.In("zh") != "MLW：Not found" {
		t.Fatal(w)
	}
}
