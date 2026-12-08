import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { bookings, Booking } from './bookings.data.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';

@Injectable()
export class BookingsService {
  private items: Booking[] = bookings.map((item) => ({ ...item }));
  private nextId = 11;

  findAll(
    room: string | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    if (room && !['R301', 'R302', 'R401', 'R402'].includes(room))
      throw new BadRequestException('room ไม่อยู่ในรายการที่กำหนด');
    if (date && !this.isValidDate(date))
      throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD');
    const filtered = this.items.filter(
      (item) => (!room || item.room === room) && (!date || item.date === date),
    );
    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  search(q: string) {
    const keyword = q.toLowerCase();
    return this.items.filter((item) =>
      item.bookedBy.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): Booking {
    const item = this.items.find((value) => value.id === id);
    if (!item) throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    return item;
  }

  create(dto: CreateBookingDto): Booking {
    this.validate(dto, false);
    const item: Booking = { id: this.nextId++, ...dto };
    this.items.push(item);
    return item;
  }

  update(id: number, dto: UpdateBookingDto): Booking {
    if (Object.keys(dto).length === 0)
      throw new BadRequestException('ต้องส่งเขตข้อมูลอย่างน้อยหนึ่งรายการ');
    this.validate(dto, true);
    const item = this.findOne(id);
    Object.assign(item, dto);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }

  private validate(dto: Partial<CreateBookingDto>, update: boolean): void {
    const allowed = ['room', 'bookedBy', 'date', 'startHour', 'hours'];
    if (Object.keys(dto).some((key) => !allowed.includes(key)))
      throw new BadRequestException('มีเขตข้อมูลที่ไม่รองรับ');
    if (
      !update &&
      allowed.some((key) => !Object.prototype.hasOwnProperty.call(dto, key))
    )
      throw new BadRequestException('ต้องส่งข้อมูลทุกเขตข้อมูล');
    if (
      dto.room !== undefined &&
      !['R301', 'R302', 'R401', 'R402'].includes(dto.room)
    )
      throw new BadRequestException('room ไม่อยู่ในรายการที่กำหนด');
    if (
      dto.bookedBy !== undefined &&
      (typeof dto.bookedBy !== 'string' ||
        dto.bookedBy.length < 1 ||
        dto.bookedBy.length > 80)
    )
      throw new BadRequestException(
        'bookedBy ต้องเป็นข้อความความยาว 1 ถึง 80 อักขระ',
      );
    if (dto.date !== undefined && !this.isValidDate(dto.date))
      throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD');
    if (
      dto.startHour !== undefined &&
      (!Number.isInteger(dto.startHour) ||
        dto.startHour < 8 ||
        dto.startHour > 18)
    )
      throw new BadRequestException('startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 18');
    if (
      dto.hours !== undefined &&
      (!Number.isInteger(dto.hours) || dto.hours < 1 || dto.hours > 4)
    )
      throw new BadRequestException('hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4');
  }

  private isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }
}
