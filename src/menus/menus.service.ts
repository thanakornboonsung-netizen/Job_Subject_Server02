import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { menus, Menu } from './menus.data.js';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';

@Injectable()
export class MenusService {
  private items: Menu[] = menus.map((item) => ({ ...item }));
  private nextId = 11;

  findAll(
    shop: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter(
      (item) =>
        (!shop || item.shop === shop) &&
        (maxPrice === undefined || item.price <= maxPrice),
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
    return this.items.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.shop.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): Menu {
    const item = this.items.find((value) => value.id === id);
    if (!item) throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    return item;
  }

  create(dto: CreateMenuDto): Menu {
    this.validate(dto, false);
    const item: Menu = { id: this.nextId++, ...dto };
    this.items.push(item);
    return item;
  }

  update(id: number, dto: UpdateMenuDto): Menu {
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

  private validate(dto: Partial<CreateMenuDto>, update: boolean): void {
    const allowed = ['name', 'shop', 'category', 'price', 'spicyLevel'];
    if (Object.keys(dto).some((key) => !allowed.includes(key)))
      throw new BadRequestException('มีเขตข้อมูลที่ไม่รองรับ');
    if (!update) {
      if (
        allowed.some((key) => !Object.prototype.hasOwnProperty.call(dto, key))
      )
        throw new BadRequestException('ต้องส่งข้อมูลทุกเขตข้อมูล');
    }
    if (
      dto.name !== undefined &&
      (typeof dto.name !== 'string' ||
        dto.name.length < 1 ||
        dto.name.length > 120)
    )
      throw new BadRequestException('name ต้องเป็นข้อความความยาว 1 ถึง 120 อักขระ');
    if (
      dto.shop !== undefined &&
      (typeof dto.shop !== 'string' ||
        dto.shop.length < 1 ||
        dto.shop.length > 60)
    )
      throw new BadRequestException('shop ต้องเป็นข้อความความยาว 1 ถึง 60 อักขระ');
    if (
      dto.category !== undefined &&
      !['rice', 'noodle', 'drink', 'dessert'].includes(dto.category)
    )
      throw new BadRequestException('category ไม่อยู่ในรายการที่กำหนด');
    if (
      dto.price !== undefined &&
      (!Number.isInteger(dto.price) || dto.price < 10 || dto.price > 500)
    )
      throw new BadRequestException('price ต้องเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500');
    if (
      dto.spicyLevel !== undefined &&
      (!Number.isInteger(dto.spicyLevel) ||
        dto.spicyLevel < 0 ||
        dto.spicyLevel > 5)
    )
      throw new BadRequestException('spicyLevel ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5');
  }
}
