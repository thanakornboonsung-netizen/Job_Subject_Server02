import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { equipments, Equipment } from './equipments.data.js';
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';

@Injectable()
export class EquipmentsService {
  private items: Equipment[] = equipments.map((item) => ({ ...item }));
  private nextId = 11;

  findAll(
    type: string | undefined,
    status: string | undefined,
    page: number,
    limit: number,
  ) {
    if (type && !['camera', 'laptop', 'sensor', 'projector'].includes(type))
      throw new BadRequestException('type ไม่อยู่ในรายการที่กำหนด');
    if (status && !['available', 'borrowed', 'repair'].includes(status))
      throw new BadRequestException('status ไม่อยู่ในรายการที่กำหนด');
    const filtered = this.items.filter(
      (item) =>
        (!type || item.type === type) && (!status || item.status === status),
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
      item.name.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): Equipment {
    const item = this.items.find((value) => value.id === id);
    if (!item) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    return item;
  }

  create(dto: CreateEquipmentDto): Equipment {
    this.validate(dto, false);
    const item: Equipment = { id: this.nextId++, ...dto };
    this.items.push(item);
    return item;
  }

  update(id: number, dto: UpdateEquipmentDto): Equipment {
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

  private validate(dto: Partial<CreateEquipmentDto>, create: boolean): void {
    const allowed = ['name', 'type', 'status', 'pricePerDay', 'year'];
    if (Object.keys(dto).some((key) => !allowed.includes(key)))
      throw new BadRequestException('มีเขตข้อมูลที่ไม่รองรับ');
    if (create && Object.keys(dto).length === 0)
      throw new BadRequestException('ต้องส่งเขตข้อมูลอย่างน้อยหนึ่งรายการ');
    if (
      !create &&
      allowed.some((key) => !Object.prototype.hasOwnProperty.call(dto, key))
    )
      throw new BadRequestException('ต้องส่งข้อมูลทุกเขตข้อมูล');
    if (
      dto.name !== undefined &&
      (typeof dto.name !== 'string' ||
        dto.name.length < 1 ||
        dto.name.length > 120)
    )
      throw new BadRequestException('name ต้องเป็นข้อความความยาว 1 ถึง 120 อักขระ');
    if (
      dto.type !== undefined &&
      !['camera', 'laptop', 'sensor', 'projector'].includes(dto.type)
    )
      throw new BadRequestException('type ไม่อยู่ในรายการที่กำหนด');
    if (
      dto.status !== undefined &&
      !['available', 'borrowed', 'repair'].includes(dto.status)
    )
      throw new BadRequestException('status ไม่อยู่ในรายการที่กำหนด');
    if (
      dto.pricePerDay !== undefined &&
      (!Number.isInteger(dto.pricePerDay) ||
        dto.pricePerDay < 0 ||
        dto.pricePerDay > 5000)
    )
      throw new BadRequestException('pricePerDay ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5000');
    if (
      dto.year !== undefined &&
      (!Number.isInteger(dto.year) || dto.year < 2550 || dto.year > 2569)
    )
      throw new BadRequestException('year ต้องเป็นจำนวนเต็มตั้งแต่ 2550 ถึง 2569');
  }
}
