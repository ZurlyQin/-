// 中国移动去广告 · Loon 适配
// 原规则 @ddgksf2013，V1.0.2（2026-12-04）
// https://ddgksf2013.top/rewrite/ChinaMobileAds.conf
// 处理原配置的两条本地响应和三条 jq 规则。
(function () {
  "use strict";

  function blankPage(request) {
    const url = request.url.split("#")[0];
    const placeholder = /^https:\/\/ddgksf2013\.top\/__qx_chinamobile_blank__\/(?:aigou|entertainment)(?:\?|$)/;
    const market = /^https:\/\/dev\.coc\.10086\.cn\/coc3\/canvas\/rightsmarket-h5-canvas\/online\/home\?(?:.*&)?channelCode=P00000008211(?:&|$)/;
    if (!placeholder.test(url) && !market.test(url)) return {};

    return {
      response: {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "Content-Security-Policy": "default-src 'none'; base-uri 'none'; form-action 'none'",
          "Referrer-Policy": "no-referrer"
        },
        body: request.method === "HEAD" ? "" :
          '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title></title></head><body></body></html>'
      }
    };
  }

  function filterAds(request, response) {
    const status = response.status || response.statusCode;
    if ((status && Number(status) !== 200) || typeof response.body !== "string") return {};
    const data = JSON.parse(response.body);
    if (!data || typeof data !== "object") return {};
    const path = request.url.split(/[?#]/, 1)[0];
    let key, keep;
    switch (path) {
      case "https://ad.mcloud.139.com/advertapi/adv-filter/adv-filter/AdInfoFilter/getAdInfos":
        key = "body";
        keep = item => !item || item.adPosId !== 66283;
        break;
      case "https://fintech.12580life.com/fintech/wallet/v1/floor/banner":
        key = "list";
        keep = () => false;
        break;
      case "https://fintech.12580life.com/fintech/wallet/v1/cornerContentQuery":
        key = "list";
        keep = item => !item || typeof item.angularContent !== "string" || item.angularContent === "";
        break;
      default:
        return {};
    }
    if (!Array.isArray(data[key])) return {};
    const filtered = data[key].filter(keep);
    if (filtered.length === data[key].length) return {};
    data[key] = filtered;
    return { body: JSON.stringify(data) };
  }

  let result = {};
  try {
    result = typeof $response === "undefined" || !$response
      ? blankPage($request)
      : filterAds($request, $response);
  } catch (_) {
    // 遇到无效 JSON 或未知结构时保留原始数据，不记录响应内容。
  }
  $done(result);
})();
