// Demonstration collections referencing sample songs from the built-in catalogue.
const pastSaturdays = [
  {
    id: 'demo-2024-04-13',
    date: '2024-04-13',
    songIds: ['eutai-swar', 'goreto-ko-diyo', 'asrayako-chhaya', 'baadeko-roti', 'gharsamma-aashish'],
  },
  {
    id: 'demo-2024-04-20',
    date: '2024-04-20',
    songIds: ['bihan-ko-jyoti', 'nirab-prarthana', 'khula-hridaya', 'khusi-sanga-dinchhu', 'shantima-farkaun'],
  },
]

export function getPastSaturdays() {
  return [...pastSaturdays].sort((first, second) => second.date.localeCompare(first.date))
}

export function getPastSaturday(id) {
  return pastSaturdays.find((session) => session.id === id)
}
