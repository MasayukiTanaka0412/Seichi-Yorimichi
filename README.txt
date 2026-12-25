聖地よりみち　静的サイト設置ガイド

ZIPを展開し、index.html が公開先の直下に来るように全ファイルと images フォルダをまとめて配置します。
例　https://example.com/seichi/ に置く場合は公開フォルダの seichi/index.html に配置します。
サブフォルダへの配置も可能です。ビルド、サーバー側のプログラム、データベース、APIキーは不要です。
HTML・JS・CSS は UTF-8 で配信してください。

「現在地で探す」には HTTPS とブラウザの位置情報許可が必要です。ページを直接開いてください。
位置情報を使わない場合は「地点を選ぶ」か地図をタップして検索します。
Macで試す場合は展開先で python3 -m http.server 8000 --bind 127.0.0.1 を実行し、同じMacで http://localhost:8000/ を開きます。終了は Control+C。
動作確認の目安　東京駅のサンプルは半径20kmで586件、500mで5件。
位置情報はボタンを押した時に取得し、距離をブラウザ内で計算します。アプリは位置履歴を保存しません。
背景地図は国土地理院の地理院タイルをオンラインで取得します。地図の表示範囲に応じたリクエストが発生します。
Google マップのリンクには選択した聖地の座標を含みます。
厳しいセキュリティポリシーを独自設定している場合は、位置情報、インラインのスタイルとイベント、地図画像の読み込みが制限されていないかご確認ください。

データ　200作品・2,000件。data.js に収録。出典と利用条件の表示を維持してください。
Anitabi 動画巡礼地図と投稿者の皆さま　https://anitabi.cn/
公開スナップショット　https://github.com/Xmader/anitabi_backup
抜粋・統合・日本語化・場面メモ追加。加工した聖地データは CC BY-NC-SA 4.0（表示・非営利・継承）。
https://creativecommons.org/licenses/by-nc-sa/4.0/
放送年参考　Bangumi Data、東映アニメーション。地域判定　地球地図日本（国土地理院）を基にした Data of Japan。
地理院タイル　https://maps.gsi.go.jp/development/ichiran.html
Leaflet 1.9.4　BSD 2-Clause License（LICENSE.txt）
