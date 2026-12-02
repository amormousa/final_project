import { useEffect, useId, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './DatePicker.css'

export interface DatePickerProps {
  name: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  label: string
  dir?: 'ltr' | 'rtl'
  required?: boolean
}

function parseDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const date = new Date(0)
  date.setFullYear(year, month, day)
  date.setHours(0, 0, 0, 0)

  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day
    ? date
    : null
}

function formatDateValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function firstOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function DatePicker({ name, value, onChange, onBlur, label, dir, required }: DatePickerProps) {
  const { i18n } = useTranslation()
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const isRtl = dir === 'rtl' || (!dir && i18n.resolvedLanguage?.startsWith('ar'))
  const locale = i18n.resolvedLanguage ?? i18n.language
  const [today] = useState(() => new Date())
  const selectedDate = parseDate(value)
  const todayValue = formatDateValue(today)
  const [isOpen, setIsOpen] = useState(false)
  const [showYears, setShowYears] = useState(false)
  const [visibleMonth, setVisibleMonth] = useState(() => firstOfMonth(selectedDate ?? today))
  const [yearRangeStart, setYearRangeStart] = useState(
    () => Math.floor((selectedDate ?? today).getFullYear() / 10) * 10,
  )
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(visibleMonth)
  const formatYear = (year: number) => new Intl.NumberFormat(locale, { useGrouping: false }).format(year)
  const yearRangeLabel = `${formatYear(yearRangeStart)}-${formatYear(yearRangeStart + 9)}`
  const periodLabel = showYears ? yearRangeLabel : monthLabel
  const dateLabel = selectedDate
    ? new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(selectedDate)
    : ''
  const weekdayLabels = Array.from({ length: 7 }, (_, index) => (
    new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2023, 0, index + 1))
  ))
  const firstWeekday = firstOfMonth(visibleMonth).getDay()
  const calendarDays = Array.from({ length: 42 }, (_, index) => (
    new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), index - firstWeekday + 1)
  ))
  const previousPeriodLabel = showYears
    ? (isRtl ? 'العقد السابق' : 'Previous decade')
    : (isRtl ? 'الشهر السابق' : 'Previous month')
  const nextPeriodLabel = showYears
    ? (isRtl ? 'العقد التالي' : 'Next decade')
    : (isRtl ? 'الشهر التالي' : 'Next month')
  const periodToggleLabel = showYears
    ? (isRtl ? 'عرض التقويم' : 'Show calendar days')
    : (isRtl ? 'اختيار السنة' : 'Choose year')
  const clearLabel = isRtl ? 'مسح' : 'Clear'
  const todayLabel = isRtl ? 'اليوم' : 'Today'
  const calendarLabel = isRtl ? 'التقويم' : 'Calendar'
  const PreviousIcon = isRtl ? ChevronRight : ChevronLeft
  const NextIcon = isRtl ? ChevronLeft : ChevronRight

  useEffect(() => {
    if (!isOpen) return

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer)
  }, [isOpen])

  const openCalendar = () => {
    const dateToShow = selectedDate ?? today
    setVisibleMonth(firstOfMonth(dateToShow))
    setYearRangeStart(Math.floor(dateToShow.getFullYear() / 10) * 10)
    setShowYears(false)
    setIsOpen(true)
  }

  const selectDate = (date: Date) => {
    onChange(formatDateValue(date))
    onBlur?.()
    setIsOpen(false)
  }

  const clearDate = () => {
    onChange('')
    onBlur?.()
    setIsOpen(false)
  }

  const selectToday = () => selectDate(new Date())

  return (
    <div
      className="pg-form-field"
      dir={dir ?? (isRtl ? 'rtl' : 'ltr')}
      ref={rootRef}
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && rootRef.current?.contains(event.relatedTarget)) return
        onBlur?.()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false)
          triggerRef.current?.focus()
        }
      }}
    >
      <label className="pg-form-label" htmlFor={id}>
        {label}
        {required && <span className="pg-form-required" aria-hidden="true">*</span>}
      </label>
      <div className="pg-date-picker">
        <button
          ref={triggerRef}
          id={id}
          className="pg-form-control pg-date-picker__trigger"
          type="button"
          aria-label={label}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={`${id}-calendar`}
          aria-required={required}
          onClick={() => (isOpen ? setIsOpen(false) : openCalendar())}
        >
          <span className={dateLabel ? undefined : 'pg-date-picker__placeholder'}>
            {dateLabel || 'YYYY-MM-DD'}
          </span>
          <CalendarDays size={18} aria-hidden="true" />
        </button>
        <input type="hidden" name={name} value={value} />
        {isOpen && (
          <div
            className="pg-date-picker__popover"
            id={`${id}-calendar`}
            role="dialog"
            aria-label={`${calendarLabel}: ${monthLabel}`}
            dir={dir ?? (isRtl ? 'rtl' : 'ltr')}
          >
            <header className="pg-date-picker__header">
              <button
                className="pg-date-picker__nav"
                type="button"
                aria-label={previousPeriodLabel}
                onClick={() => {
                  if (showYears) {
                    setYearRangeStart((start) => start - 10)
                  } else {
                    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))
                  }
                }}
              >
                <PreviousIcon size={18} aria-hidden="true" />
              </button>
              <button
                className="pg-date-picker__period"
                type="button"
                aria-label={periodToggleLabel}
                aria-expanded={showYears}
                onClick={() => {
                  if (showYears) {
                    setShowYears(false)
                  } else {
                    setYearRangeStart(Math.floor(visibleMonth.getFullYear() / 10) * 10)
                    setShowYears(true)
                  }
                }}
              >
                <span aria-live="polite">{periodLabel}</span>
              </button>
              <button
                className="pg-date-picker__nav"
                type="button"
                aria-label={nextPeriodLabel}
                onClick={() => {
                  if (showYears) {
                    setYearRangeStart((start) => start + 10)
                  } else {
                    setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))
                  }
                }}
              >
                <NextIcon size={18} aria-hidden="true" />
              </button>
            </header>
            {showYears ? (
              <div className="pg-date-picker__years">
                {Array.from({ length: 10 }, (_, index) => yearRangeStart + index).map((year) => {
                  const isSelected = year === visibleMonth.getFullYear()

                  return (
                    <button
                      key={year}
                      className="pg-date-picker__year"
                      type="button"
                      aria-label={formatYear(year)}
                      aria-pressed={isSelected}
                      data-selected={isSelected || undefined}
                      onClick={() => {
                        setVisibleMonth((month) => new Date(year, month.getMonth(), 1))
                        setShowYears(false)
                      }}
                    >
                      {formatYear(year)}
                    </button>
                  )
                })}
              </div>
            ) : (
              <>
                <div className="pg-date-picker__weekdays" aria-hidden="true">
                  {weekdayLabels.map((weekday, index) => <span key={`${weekday}-${index}`}>{weekday}</span>)}
                </div>
                <div className="pg-date-picker__days">
                  {calendarDays.map((date) => {
                    const dateValue = formatDateValue(date)
                    const isSelected = dateValue === value
                    const isToday = dateValue === todayValue
                    const isOutsideMonth = date.getMonth() !== visibleMonth.getMonth()

                    return (
                      <button
                        key={dateValue}
                        className="pg-date-picker__day"
                        type="button"
                        aria-label={new Intl.DateTimeFormat(locale, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }).format(date)}
                        aria-pressed={isSelected}
                        aria-current={isToday ? 'date' : undefined}
                        data-selected={isSelected || undefined}
                        data-today={isToday || undefined}
                        data-outside-month={isOutsideMonth || undefined}
                        onClick={() => selectDate(date)}
                      >
                        {new Intl.NumberFormat(locale, { useGrouping: false }).format(date.getDate())}
                      </button>
                    )
                  })}
                </div>
              </>
            )}
            <footer className="pg-date-picker__footer">
              <button className="pg-date-picker__action" type="button" onClick={clearDate}>{clearLabel}</button>
              <button className="pg-date-picker__action" type="button" onClick={selectToday}>{todayLabel}</button>
            </footer>
          </div>
        )}
      </div>
    </div>
  )
}
