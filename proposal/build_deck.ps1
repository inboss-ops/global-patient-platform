$ErrorActionPreference = 'Stop'
$root = 'c:\Users\inbos\OneDrive\Desktop\workspace\global-patient-platform\proposal'
$out  = Join-Path $root '퍼스타_한국건강관리협회_해외환자플랫폼_제안서.pptx'
$png  = $args[0]
$F = 'Malgun Gothic'

function RGBc([string]$h) { $r=[Convert]::ToInt32($h.Substring(0,2),16); $g=[Convert]::ToInt32($h.Substring(2,2),16); $b=[Convert]::ToInt32($h.Substring(4,2),16); return [int]($r + 256*$g + 65536*$b) }
$NAVY = RGBc '0F4C5C'; $TEAL = RGBc '1A7F8E'; $MINT = RGBc 'E6F2EF'; $ORANGE = RGBc 'E36414'
$PEACH = RGBc 'FDEBDD'; $INK = RGBc '1F2A30'; $GRAY = RGBc '5F6B73'; $WHITE = RGBc 'FFFFFF'
$SOFT = RGBc 'F3F6F6'; $PALE = RGBc 'B9DAD4'; $LINE = RGBc 'C9D6D4'

$pp = New-Object -ComObject PowerPoint.Application
$pres = $pp.Presentations.Add(0)
$pres.PageSetup.SlideWidth = 960; $pres.PageSetup.SlideHeight = 540

function NewSlide([int]$bg) {
  $s = $pres.Slides.Add($pres.Slides.Count + 1, 12)
  $s.FollowMasterBackground = 0; $s.Background.Fill.Solid(); $s.Background.Fill.ForeColor.RGB = $bg
  return $s
}
function Fmt($r, $size, $color, $bold, $align) {
  $r.Font.Name = $F; $r.Font.NameFarEast = $F; $r.Font.Size = [single]$size; $r.Font.Color.RGB = [int]$color
  $r.Font.Bold = $(if ($bold) { -1 } else { 0 }); $r.ParagraphFormat.Alignment = $align
}
function T($s, $x, $y, $w, $h, $text, $size, $color, $bold = $false, $align = 1, $anchor = 1) {
  $t = $s.Shapes.AddTextbox(1, $x, $y, $w, $h); $tf = $t.TextFrame
  $tf.MarginLeft = 0; $tf.MarginRight = 0; $tf.MarginTop = 0; $tf.MarginBottom = 0
  $tf.WordWrap = -1; $tf.AutoSize = 0; $tf.VerticalAnchor = $anchor
  $tf.TextRange.Text = $text; Fmt $tf.TextRange $size $color $bold $align
  $t.TextFrame2.TextRange.ParagraphFormat.WordWrap = -1
  return $t
}
function Box($s, $x, $y, $w, $h, $fill, $shape = 5) {
  $b = $s.Shapes.AddShape($shape, $x, $y, $w, $h); $b.Fill.Solid(); $b.Fill.ForeColor.RGB = $fill
  $b.Line.Visible = 0; $b.Shadow.Visible = 0
  if ($shape -eq 5) { $b.Adjustments.Item(1) = 0.08 }
  return $b
}
function ST($b, $text, $size, $color, $bold = $false, $align = 2, $m = 6) {
  $tf = $b.TextFrame; $tf.MarginLeft = $m; $tf.MarginRight = $m; $tf.MarginTop = 2; $tf.MarginBottom = 2
  $tf.WordWrap = -1; $tf.VerticalAnchor = 3; $tf.TextRange.Text = $text; Fmt $tf.TextRange $size $color $bold $align
  $b.TextFrame2.TextRange.ParagraphFormat.WordWrap = -1
}
function Bul($t) {
  $p = $t.TextFrame.TextRange.ParagraphFormat; $p.Bullet.Visible = -1; $p.Bullet.Character = 8226; $p.SpaceAfter = 5
  $t.TextFrame.Ruler.Levels(1).FirstMargin = 0; $t.TextFrame.Ruler.Levels(1).LeftMargin = 13
}
function Header($s, $kicker, $title, $num) {
  [void](T $s 40 26 880 18 $kicker 12 $ORANGE $true)
  [void](T $s 40 46 880 40 $title 26 $NAVY $true)
  [void](T $s 40 512 500 14 '㈜퍼스타 × 한국건강관리협회 | 해외환자 원스톱 플랫폼 제안' 9 $GRAY)
  [void](T $s 820 512 100 14 "$num" 9 $GRAY $false 3)
}
function Notes($s, $text) { $s.NotesPage.Shapes.Placeholders(2).TextFrame.TextRange.Text = $text }
function Tbl($s, $x, $y, $w, $data, $colW, $hiRow = -1, $rowH = 34, $size = 12) {
  $rows = $data.Count; $cols = $data[0].Count
  $sh = $s.Shapes.AddTable($rows, $cols, $x, $y, $w, $rows * $rowH); $tb = $sh.Table
  for ($c = 1; $c -le $cols; $c++) { $tb.Columns.Item($c).Width = $colW[$c-1] }
  for ($r = 1; $r -le $rows; $r++) {
    $tb.Rows.Item($r).Height = $rowH
    for ($c = 1; $c -le $cols; $c++) {
      $cell = $tb.Cell($r, $c); $cs = $cell.Shape
      $cs.TextFrame.MarginLeft = 8; $cs.TextFrame.MarginRight = 6; $cs.TextFrame.VerticalAnchor = 3
      $cs.TextFrame.TextRange.Text = $data[$r-1][$c-1]
      if ($r -eq 1) { $fill = $NAVY; $col = $WHITE; $bold = $true }
      elseif ($r -eq $hiRow) { $fill = $PEACH; $col = $INK; $bold = $true }
      else { $fill = $(if ($r % 2 -eq 0) { $WHITE } else { $SOFT }); $col = $INK; $bold = ($c -eq 1) }
      $cs.Fill.Solid(); $cs.Fill.ForeColor.RGB = $fill
      Fmt $cs.TextFrame.TextRange $size $col $bold $(if ($c -eq 1) { 1 } else { 2 })
      $cs.TextFrame2.TextRange.ParagraphFormat.WordWrap = -1
      foreach ($bi in 1..4) { $cell.Borders.Item($bi).ForeColor.RGB = $LINE; $cell.Borders.Item($bi).Weight = 0.75 }
    }
  }
  return $sh
}

# ---------- 1. Title ----------
$s = NewSlide $NAVY
[void](T $s 60 110 520 20 '한국건강관리협회 협력 제안 · 2026. 12' 14 (RGBc 'F4A261') $true)
[void](T $s 60 140 540 130 "해외환자 검진·치료`r원스톱 플랫폼" 40 $WHITE $true)
[void](T $s 60 285 520 60 "영상CD 자동제작 파트너 퍼스타가 제안하는`r‘퍼스타 글로벌케어(가칭)’" 16 $MINT)
[void](T $s 60 455 400 18 '㈜퍼스타 | 연구소기업' 12 $PALE)
$labels = @('상담·영상', 'AI 매칭', '검진·치료', '숙박', '맛집·관광', '항공·결제')
for ($i = 0; $i -lt 6; $i++) {
  $cx = 625 + ($i % 3) * 105; $cy = 140 + [math]::Floor($i / 3) * 150
  $c = Box $s $cx $cy 76 76 $(if ($i -eq 2) { $ORANGE } else { $TEAL }) 9
  ST $c ("{0}" -f ($i + 1)) 24 $WHITE $true
  [void](T $s ($cx - 17) ($cy + 86) 110 18 $labels[$i] 13 $WHITE $true 2)
}
Notes $s '오늘 제안드릴 내용은 해외환자가 한국에 와서 검진과 치료를 받는 전 과정을 하나의 플랫폼에서 해결하는 원스톱 서비스입니다. 퍼스타는 이미 협회 15개 지부에 영상CD 자동제작 서비스를 공급하고 있는 파트너로서, 이 인프라를 해외환자 유치로 확장하고자 합니다. (약 30초)'

# ---------- 2. Market ----------
$s = NewSlide $WHITE
Header $s '시장 기회' '외국인 환자 200만 시대, 검진은 아직 3%' 2
$stats = @(
  @('201만 명', '2025년 외국인 환자(실환자)', '전년 대비 +71.9%, 역대 최대'),
  @('62.9%', '피부과 진료 비중', '미용 중심 플랫폼 경쟁 과열'),
  @('3.1%', '검진센터 비중(6.5만 명)', '공공 검진 브랜드의 성장 여지'),
  @('87.2%', '서울 방문 집중', '지역 거점 분산 수요 존재')
)
for ($i = 0; $i -lt 4; $i++) {
  $x = 40 + $i * 225; $hi = ($i -eq 2)
  [void](Box $s $x 110 205 200 $(if ($hi) { $ORANGE } else { $MINT }))
  $fg = $(if ($hi) { $WHITE } else { $NAVY }); $fg2 = $(if ($hi) { $WHITE } else { $INK }); $fg3 = $(if ($hi) { (RGBc 'FFE8D6') } else { $GRAY })
  [void](T $s ($x + 18) 132 175 50 $stats[$i][0] 38 $fg $true)
  [void](T $s ($x + 18) 200 175 40 $stats[$i][1] 14 $fg2 $true)
  [void](T $s ($x + 18) 250 175 40 $stats[$i][2] 12 $fg3)
}
$b = Box $s 40 335 880 115 $NAVY
[void](T $s 66 355 830 30 "기회: 미용 플랫폼이 놓친 ‘검진·중증치료’ 수요 + 협회 전국 15개 지부라는 지역 거점" 17 $WHITE $true)
[void](T $s 66 395 830 40 "중앙아시아(카자흐스탄 등) 환자는 내과·검진 중심 이용 패턴 유지 — 몽골 1차 모객 환자와 같은 수요층`r→ 신뢰할 수 있는 공공 검진기관 + 투명한 가격이 핵심 선택 기준" 12.5 $PALE)
[void](T $s 40 470 880 14 '출처: 보건복지부·한국보건산업진흥원, 2025년 외국인환자 유치실적(2026.4 발표)' 10 $GRAY)
Notes $s '2025년 외국인 환자는 201만 명으로 처음 200만 명을 넘었고 전년보다 72% 늘었습니다. 그러나 63%가 피부과, 87%가 서울에 몰려 있고 검진센터는 3.1%에 불과합니다. 기존 플랫폼은 대부분 미용 예약 중심입니다. 검진과 중증치료, 그리고 지역 거점은 아직 비어 있는 시장이며, 이것이 협회 전국 지부망이 가진 강점과 정확히 맞닿아 있습니다. (약 1분)'

# ---------- 3. Problem ----------
$s = NewSlide $WHITE
Header $s '현재의 문제' "환자도, 기관도 ‘연결’에서 막혀 있습니다" 3
$cols = @(
  @{ x = 40;  head = '해외 환자의 불편'; items = @('어느 기관·어느 의사가 내 질환에 맞는지 모름', '진료비·총비용을 출국 전에 알 수 없음', '통역·숙박·이동·관광을 따로따로 해결', '귀국 후 결과지·영상 확인과 현지 공유가 어려움') },
  @{ x = 490; head = '검진기관·병원의 부담'; items = @('해외 모객·마케팅 비용과 현지 영업망 부재', '외국어 통역 인력 확보 부담', '메신저·전화 예약으로 변경·노쇼·누락 발생', '해외 결제·정산·환불 리스크') }
)
foreach ($c in $cols) {
  [void](Box $s $c.x 108 430 335 $SOFT)
  [void](T $s ($c.x + 24) 126 380 26 $c.head 18 $NAVY $true)
  for ($i = 0; $i -lt 4; $i++) {
    $y = 175 + $i * 66
    $o = Box $s ($c.x + 24) $y 30 30 $ORANGE 9; ST $o ("{0}" -f ($i + 1)) 13 $WHITE $true 2 0
    [void](T $s ($c.x + 66) ($y + 2) 345 50 $c.items[$i] 14.5 $INK)
  }
}
[void](T $s 40 462 880 24 '→ 퍼스타 글로벌케어는 이 8가지 단절을 하나의 여정으로 묶습니다' 16 $TEAL $true 2)
Notes $s '환자는 어느 병원이 맞는지, 총비용이 얼마인지 모른 채 통역·숙박·관광을 따로 해결해야 합니다. 기관은 해외 모객 비용, 통역 인력, 전화·메신저 예약으로 인한 노쇼와 누락, 해외 정산 리스크를 떠안고 있습니다. 저희 플랫폼은 이 양쪽의 단절을 하나로 연결합니다. (약 1분)'

# ---------- 4. Solution journey ----------
$s = NewSlide $WHITE
Header $s '솔루션' '한 번 입력하고, 한 번 결제하는 원스톱 여정' 4
$steps = @(
  @('상담 입력', "증상을 직접 입력`v또는 영상CD·`v검사지 업로드`r몽골어·러시아어·`v영어 지원"),
  @('AI 매칭', "질환·영상 정보로`v기관·담당의 추천`r의사 이력 보고`v직접 선택 가능"),
  @('투명 견적', "진료 항목 체크 시`v금액 즉시 표시`r옵션 추가·삭제`v자유롭게"),
  @('여정 패키지', "병원 주변 가성비`v숙소·맛집·관광`r항공권까지`v옵션으로 선택"),
  @('총액 결제', "항공~관광 합계`v1회 결제`r진료 완료까지`v에스크로 보관"),
  @('방문·사후관리', "현장 통역사 →`v병원 내 AI 통역`r결과지 번역·`v영상CD 제공")
)
for ($i = 0; $i -lt 6; $i++) {
  $x = 40 + $i * 148; $hi = ($i -eq 4)
  [void](Box $s $x 110 140 280 $(if ($hi) { $PEACH } else { $MINT }))
  $o = Box $s ($x + 50) 126 40 40 $(if ($hi) { $ORANGE } else { $TEAL }) 9; ST $o ("{0}" -f ($i + 1)) 16 $WHITE $true 2 0
  [void](T $s ($x + 12) 180 116 22 $steps[$i][0] 15 $NAVY $true 2)
  $d = T $s ($x + 8) 216 126 175 $steps[$i][1] 13 $INK $false 2; $d.TextFrame.TextRange.ParagraphFormat.SpaceAfter = 10
}
$b = Box $s 40 410 880 72 $NAVY
[void](T $s 66 422 830 20 '3대 핵심 엔진' 12 (RGBc 'F4A261') $true)
[void](T $s 66 445 830 24 '① 의료영상 자동처리(퍼스타 기존 기술)    ② AI 기관·의사 매칭    ③ 통합 견적·결제·정산' 15 $WHITE $true)
Notes $s '환자는 질환과 원하는 치료를 글로 쓰거나 영상CD·검사 문서를 올리기만 하면 됩니다. AI가 가장 맞는 기관과 의사를 추천하고, 환자는 추천을 따르거나 의사 이력을 보고 직접 고를 수 있습니다. 진료 항목을 체크하면 가격이 바로 보이고, 숙박·맛집·관광·항공까지 옵션으로 고르면 총액이 자동 산출되어 한 번에 결제합니다. 통역은 초기에 통역사를 투입하고, 이후 병원 내 AI 통역으로 전환합니다. (약 1분 30초)'

# ---------- 5. Two tracks ----------
$s = NewSlide $WHITE
Header $s '서비스 구조' '검진과 치료, 2트랙으로 나누고 하나로 잇습니다' 5
[void](Box $s 40 108 395 285 $MINT)
[void](T $s 64 126 350 18 'TRACK A · 검진' 12 $ORANGE $true)
[void](T $s 64 150 350 56 "한국건강관리협회 15개 지부`r한국의학연구소" 18 $NAVY $true)
$t = T $s 64 222 350 150 "표준 검진 패키지·정찰가 → 즉시 예약 확정`r다국어 검진 결과지 + 영상CD 제공`r통역사 동행·결과 상담 통역`r1차 모객: 몽골 단체·개별 검진" 15 $INK; Bul $t
[void](Box $s 525 108 395 285 $PEACH)
[void](T $s 549 126 350 18 'TRACK B · 치료' 12 $ORANGE $true)
[void](T $s 549 150 350 56 "순천향대천안병원 · 충북대병원`r제주대병원 등 협력 병원" 18 $NAVY $true)
$t = T $s 549 222 350 150 "영상·소견 사전 검토 → 의사 견적 확정`r중증·전문 치료, 의사 선택권 보장`r현장 통역사 → 병원 내 AI 통역 전환`r치료 후 경과 영상·소견 귀국 제공" 15 $INK; Bul $t
$a = Box $s 448 222 64 40 $ORANGE 33
[void](T $s 438 270 84 40 "이상소견`r치료 연계" 11 $ORANGE $true 2)
[void](Box $s 40 410 880 75 $NAVY)
[void](T $s 66 422 830 24 '연결 고리 = 퍼스타 의료영상CD 자동제작 시스템' 16 $WHITE $true)
[void](T $s 66 450 830 22 '이미 협회 15개 지부와 대학병원에서 운영 중 → 검진 영상이 치료 병원으로 끊김 없이 전달' 12.5 $PALE)
Notes $s '서비스는 두 트랙입니다. 검진은 협회 지부와 한국의학연구소에서, 치료는 순천향대천안병원·충북대병원·제주대병원 같은 협력 병원에서 진행합니다. 핵심은 검진에서 이상소견이 나오면 치료 트랙으로 바로 연결된다는 점입니다. 그 연결 고리가 이미 협회 지부에서 쓰고 계신 퍼스타 영상CD 시스템이라 별도 구축 부담이 없습니다. (약 1분)'

# ---------- 6. Booking integration ----------
$s = NewSlide $WHITE
Header $s '예약 연동 방식' "예약은 ‘기관 확정형’으로 시작해 EMR 연동으로 진화합니다" 6
$data = @(
  @('예약 방식', '속도', '정확성', '기관 부담', '도입 기간', '평가'),
  @('① EMR 실시간 연동', '즉시', '매우 높음', '높음(개발·보안심의)', '6~12개월+', '장기 목표'),
  @('② 플랫폼 접수 후 전화 연락', '1~3일', '낮음(수기 전달 오류)', '중간(전화 응대)', '즉시', '비권장'),
  @('③ 플랫폼 예약 → 기관 확정', '수 시간 이내', '높음(기관 직접 확인)', '낮음(1클릭 확정)', '1~2개월', '권장 ★')
)
[void](Tbl $s 40 104 880 $data @(220, 100, 160, 160, 110, 130) 4 33 12.5)
$ph = @(
  @('1단계 · 즉시', '기관 확정형', "플랫폼 예약요청 → 기관 웹콘솔·알림톡에서 1클릭 확정`rSLA: 검진 4시간, 치료 24시간"),
  @('2단계 · 3~6개월', '슬롯 배정형', "지부별 외국인 전용 검진 슬롯을 미리 배정`r→ 검진은 결제와 동시에 즉시 확정"),
  @('3단계 · 6개월~', 'EMR·API 연동', "예약량이 많은 기관부터 EMR 연동`r→ 자동 확정·결과 자동 회신")
)
for ($i = 0; $i -lt 3; $i++) {
  $x = 40 + $i * 300
  [void](Box $s $x 262 280 165 $(if ($i -eq 0) { $PEACH } else { $MINT }))
  [void](T $s ($x + 18) 278 245 16 $ph[$i][0] 11.5 $ORANGE $true)
  [void](T $s ($x + 18) 298 245 24 $ph[$i][1] 17 $NAVY $true)
  [void](T $s ($x + 18) 332 248 85 $ph[$i][2] 12.5 $INK)
  if ($i -lt 2) { [void](Box $s ($x + 284) 334 12 18 $TEAL 33) }
}
[void](T $s 40 442 880 40 "판단 근거: 기관마다 EMR 업체가 달라 일괄 연동은 기간·보안 부담이 크고, 전화 연락 방식은 느리고 오류가 잦습니다.`r기관 확정형은 즉시 도입할 수 있으면서 기관이 직접 확인하므로 정확합니다. 검진처럼 표준화된 상품은 슬롯 배정으로 ‘즉시 확정’까지 가능합니다." 11.5 $GRAY)
Notes $s '예약 방식은 세 가지를 비교했습니다. EMR 실시간 연동은 가장 빠르고 정확하지만 기관마다 EMR이 달라 개발과 보안심의에 6~12개월 이상 걸립니다. 플랫폼이 접수 후 전화하는 방식은 바로 할 수 있지만 느리고 전달 오류가 생깁니다. 그래서 플랫폼에서 예약을 요청하면 기관이 웹 화면이나 알림톡에서 한 번 클릭으로 확정하는 방식으로 시작하겠습니다. 검진은 지부별로 외국인 전용 슬롯을 미리 배정해 주시면 결제와 동시에 즉시 확정되고, 예약량이 많아지면 EMR 연동으로 넘어가는 단계적 방식이 가장 빠르고 정확합니다. (약 1분 30초)'

# ---------- 7. Competition ----------
$s = NewSlide $WHITE
Header $s '경쟁 비교' '기존 의료관광 플랫폼과 무엇이 다른가' 7
$data = @(
  @('플랫폼', '주력 분야', '검진·중증치료', '의료영상 처리', '여행 통합 결제', '귀국 후 관리'),
  @('강남언니 Unni', '피부·성형 예약', '제한적', '미지원', '컨시어지 일부', '제한적'),
  @('하이메디', '병원예약·비자·원격상담', '지원', '제한적', '컨시어지 일부', '제한적'),
  @('메디컬트레블코리아', '서울 병원 네트워크', '일부', '미지원', '일부', '제한적'),
  @('Bookimed(글로벌)', '다국가 병원 비교·견적', '지원', '소견서 전달', '일부', '제한적'),
  @('퍼스타 글로벌케어', '검진+치료 2트랙', '공공검진+대학병원', '영상CD·DICOM 자동처리', '항공~관광 총액 1회', '다국어 결과·영상 제공')
)
[void](Tbl $s 40 104 880 $data @(150, 150, 140, 170, 130, 140) 6 34 12)
[void](T $s 40 316 880 14 '※ 각 사 공개자료(앱스토어·보도자료) 기준 퍼스타 자체 분석, 2026.12' 10 $GRAY)
$chips = @(@('공공 검진기관의 신뢰', '협회·대학병원 기반 신뢰 네트워크'), @('이미 깔린 영상 인프라', '15개 지부 영상CD 시스템을 그대로 활용'), @('검진→치료→사후관리 루프', '귀국 후에도 결과·영상으로 재방문 유도'))
for ($i = 0; $i -lt 3; $i++) {
  $x = 40 + $i * 300
  [void](Box $s $x 345 280 120 $NAVY)
  [void](T $s ($x + 20) 365 245 24 ("차별점 {0}" -f ($i + 1)) 11.5 (RGBc 'F4A261') $true)
  [void](T $s ($x + 20) 386 245 26 $chips[$i][0] 16.5 $WHITE $true)
  [void](T $s ($x + 20) 418 245 40 $chips[$i][1] 12.5 $PALE)
}
Notes $s '국내외 비슷한 플랫폼을 비교했습니다. 강남언니의 Unni는 피부·성형 중심이고, 하이메디·메디컬트레블코리아는 병원 예약과 컨시어지, Bookimed는 해외 병원 비교에 강합니다. 저희 차별점은 세 가지입니다. 첫째 미용 브로커가 아닌 공공 검진기관과 대학병원 네트워크의 신뢰, 둘째 협회 지부에 이미 깔려 있는 영상 인프라, 셋째 검진에서 치료, 귀국 후 사후관리까지 이어지는 순환 구조입니다. (약 1분)'

# ---------- 8. Benefits & revenue ----------
$s = NewSlide $WHITE
Header $s '협회 혜택과 수익 구조' '협회는 검진에 집중하고, 나머지는 플랫폼이 맡습니다' 8
$ben = @(
  @('신규 해외 검진 매출', '선투자·영업비 없는 성과형 구조 — 정산 시에만 수수료'),
  @('지부 검진 슬롯 활용도 제고', '비수기·지방 지부로 외국인 수요 분산'),
  @('행정 부담 최소화', '통역·결제·서류·숙박 안내를 플랫폼이 전담'),
  @('공공 검진 브랜드의 글로벌화', '몽골 → 중앙아시아·러시아권으로 단계적 확장')
)
for ($i = 0; $i -lt 4; $i++) {
  $y = 112 + $i * 90
  $o = Box $s 40 $y 40 40 $TEAL 9; ST $o ("{0}" -f ($i + 1)) 15 $WHITE $true 2 0
  [void](T $s 96 ($y + 1) 370 24 $ben[$i][0] 16 $NAVY $true)
  [void](T $s 96 ($y + 30) 370 40 $ben[$i][1] 12.5 $INK)
}
[void](Box $s 495 104 425 350 $SOFT)
[void](T $s 520 120 380 22 '수익 구조 예시 (몽골 환자 1인 · 5박 6일)' 14.5 $NAVY $true)
$rows = @(@('종합검진 패키지 (협회)', '180만 원'), @('항공 (울란바토르↔인천)', '70만 원'), @('숙박 5박', '50만 원'), @('식사·관광·이동', '30만 원'))
for ($i = 0; $i -lt 4; $i++) {
  $y = 158 + $i * 32
  [void](T $s 520 $y 260 20 $rows[$i][0] 13 $INK)
  [void](T $s 780 $y 120 20 $rows[$i][1] 13 $INK $false 3)
}
$ln = $s.Shapes.AddLine(520, 290, 900, 290); $ln.Line.ForeColor.RGB = $GRAY; $ln.Line.Weight = 1
[void](T $s 520 300 260 22 '환자 결제 총액 (1회)' 14.5 $NAVY $true)
[void](T $s 760 300 140 22 '330만 원' 14.5 $NAVY $true 3)
[void](T $s 520 334 260 22 '퍼스타 수수료 7%' 14.5 $ORANGE $true)
[void](T $s 760 334 140 22 '23.1만 원' 14.5 $ORANGE $true 3)
[void](T $s 520 368 260 22 '협회 정산액 (검진 180만 − 7%)' 13 $INK)
[void](T $s 760 368 140 22 '167.4만 원' 13 $INK $true 3)
[void](T $s 520 410 380 70 "※ 설명용 예시 금액. 수수료는 기관·업체 정산 시 공제되며 환자 추가부담 없음.`r※ 결제금은 진료 완료까지 에스크로 보관 후 기관별 자동 정산." 10.5 $GRAY)
Notes $s '협회는 검진에만 집중하시면 됩니다. 모객, 통역, 결제, 숙박 안내는 플랫폼이 맡습니다. 선투자나 영업비 없이 실제 검진이 이뤄진 건에 대해서만 정산 시 7% 수수료를 공제합니다. 예를 들어 몽골 환자 한 분이 검진·항공·숙박·관광으로 330만 원을 결제하면 퍼스타 수수료는 23만 원, 협회는 검진비 180만 원 중 167만 원을 정산받습니다. 이 수수료율은 외국인환자 유치 수수료 고시 상한보다 낮은 수준입니다. (약 1분)'

# ---------- 9. Roadmap & ask ----------
$s = NewSlide $WHITE
Header $s '추진 계획' '추진 로드맵과 협회 요청사항' 9
$ln = $s.Shapes.AddLine(140, 128, 821, 128); $ln.Line.ForeColor.RGB = $PALE; $ln.Line.Weight = 3
$ms = @(
  @('2027 1Q', "MOU 체결·파일럿 설계`r(지부 2~3곳, 패키지·정찰가 확정)"),
  @('2027 2Q', "몽골 1차 모객 환자 검진 시행`r(현장 통역사 투입)"),
  @('2027 하반기', "15개 지부로 확대`r치료 트랙·병원 연계 본격화"),
  @('2028~', "병원 내 AI 통역 도입`r중앙아시아·러시아권 확대")
)
for ($i = 0; $i -lt 4; $i++) {
  $cx = 140 + $i * 227
  [void](Box $s ($cx - 12) 116 24 24 $(if ($i -eq 0) { $ORANGE } else { $TEAL }) 9)
  [void](T $s ($cx - 95) 152 190 22 $ms[$i][0] 15 $NAVY $true 2)
  [void](T $s ($cx - 100) 178 200 50 $ms[$i][1] 12 $INK $false 2)
}
[void](Box $s 40 262 880 220 $NAVY)
[void](T $s 66 280 830 24 '협회에 요청드리는 4가지' 17 $WHITE $true)
$asks = @('업무협약(MOU) 체결', '파일럿 지부 지정 + 외국인 검진 패키지·정찰가', '외국인 전용 검진 슬롯 배정 (월 단위)', '예약 확정·결과 발송 담당자 지정')
for ($i = 0; $i -lt 4; $i++) {
  $x = 66 + ($i % 2) * 430; $y = 325 + [math]::Floor($i / 2) * 70
  $o = Box $s $x $y 36 36 $ORANGE 9; ST $o ("{0}" -f ($i + 1)) 14 $WHITE $true 2 0
  [void](T $s ($x + 50) ($y + 7) 360 24 $asks[$i] 15 $WHITE $true)
}
[void](T $s 66 455 830 18 '퍼스타 준비사항: 외국인환자 유치업·여행업 등록, 개인정보 국외이전 동의 체계, 몽골어 통역 인력' 11 $PALE)
Notes $s '2027년 1분기에 MOU를 맺고 2~3개 지부로 파일럿을 설계, 2분기에 이미 모객한 몽골 환자 검진을 시행하겠습니다. 하반기에는 15개 지부로 넓히고 치료 연계를 본격화하며, 2028년부터 AI 통역과 중앙아시아 확대를 추진합니다. 협회에 요청드리는 것은 네 가지입니다. MOU, 파일럿 지부와 외국인 검진 패키지·가격, 외국인 전용 검진 슬롯, 그리고 예약 확정 담당자 지정입니다. 유치업 등록과 개인정보 동의 등 법적 준비는 퍼스타가 책임지고 진행합니다. (약 1분 30초)'

# ---------- 10. Closing ----------
$s = NewSlide $NAVY
[void](T $s 60 150 840 110 "몽골에서 온 첫 번째 환자,`r협회 검진으로 여정을 시작합니다" 34 $WHITE $true)
[void](T $s 60 290 840 50 "퍼스타는 플랫폼·통역·결제·영상을, 협회는 신뢰받는 검진을 —`r함께 K-검진의 해외 표준을 만들겠습니다." 16 $MINT)
[void](T $s 60 455 600 18 '㈜퍼스타 | 연구소기업 · 감사합니다' 12 $PALE)
Notes $s '이미 모객한 몽골 환자들이 첫 번째 여정을 협회 검진으로 시작할 수 있도록, 파일럿부터 함께해 주시기를 부탁드립니다. 감사합니다. (질의응답)'

$pres.SaveAs($out)
if ($png) { New-Item -ItemType Directory -Force $png | Out-Null; foreach ($sl in $pres.Slides) { $sl.Export((Join-Path $png ("s{0:D2}.png" -f $sl.SlideIndex)), 'PNG', 1440, 810) } }
$pres.Close()
"saved $out"
