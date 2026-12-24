// 기존 단일 저장 데이터도 읽는다. 두 기록은 한 번의 쓰기로 갱신한다.
const key = 'unroom-aug31-qa-v1'
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (data?.room) return { current: data }
    if (data?.current?.room) return data
  } catch {}
  return {}
}
function save(progress, restart = false) {
  const { current, previous } = load()
  const backup = restart && current ? current : previous
  localStorage.setItem(key, JSON.stringify({current: progress, previous: backup}))
}
module.exports = { load, save }
