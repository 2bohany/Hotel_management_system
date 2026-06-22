/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from 'express';
import { Room, RoomType } from '../../src/types';
import * as roomModel from '../models/room.model';

const ROOM_TYPES: RoomType[] = ['single', 'double', 'triple', 'suite'];

// Validate and normalize the shared room price/capacity fields from a request body
function parseRoomFields(body: any): { fields: Omit<Room, 'id'>; error: string | null } {
  const { floor, type, capacity, price_full_daily, price_full_corporate, price_full_monthly, price_bed_daily, price_bed_corporate, price_bed_monthly } = body;

  if (!ROOM_TYPES.includes(type)) {
    return { fields: null as any, error: "نوع الغرفة المحدد غير صالح." };
  }

  const numericFields = { floor, capacity, price_full_daily, price_full_corporate, price_full_monthly, price_bed_daily, price_bed_corporate, price_bed_monthly };
  for (const value of Object.values(numericFields)) {
    if (value === undefined || value === null || value === '' || isNaN(Number(value)) || Number(value) < 0) {
      return { fields: null as any, error: "يرجى إدخال قيم رقمية صالحة لجميع حقول السعة والتسعير." };
    }
  }

  if (Number(capacity) < 1) {
    return { fields: null as any, error: "يجب أن تكون السعة الاستيعابية للغرفة على الأقل سرير واحد." };
  }

  return {
    fields: {
      floor: Number(floor),
      type,
      capacity: Number(capacity),
      price_full_daily: Number(price_full_daily),
      price_full_corporate: Number(price_full_corporate),
      price_full_monthly: Number(price_full_monthly),
      price_bed_daily: Number(price_bed_daily),
      price_bed_corporate: Number(price_bed_corporate),
      price_bed_monthly: Number(price_bed_monthly),
    },
    error: null,
  };
}

// Add a new room
export function createRoom(req: Request, res: Response) {
  const { id } = req.body;
  const roomId = Number(id);

  if (!id || isNaN(roomId) || roomId <= 0) {
    return res.status(400).json({ error: "رقم الغرفة مطلوب ويجب أن يكون عدداً صحيحاً صالحاً." });
  }

  if (roomModel.getRoom(roomId)) {
    return res.status(400).json({ error: `يوجد بالفعل غرفة بنفس رقم (${roomId}).` });
  }

  const { fields, error } = parseRoomFields(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const newRoom: Room = { id: roomId, ...fields };
  roomModel.insertRoom(newRoom);

  res.status(201).json({ success: true, room: newRoom });
}

// Edit an existing room's number/type/capacity/pricing.
// `currentId` identifies which room to edit; `id` is the (possibly new) room number.
export function updateRoom(req: Request, res: Response) {
  const { currentId, id } = req.body;
  const oldRoomId = Number(currentId);
  const newRoomId = Number(id);

  const existing = roomModel.getRoom(oldRoomId);
  if (!existing) {
    return res.status(404).json({ error: "الغرفة غير موجودة." });
  }

  if (!id || isNaN(newRoomId) || newRoomId <= 0) {
    return res.status(400).json({ error: "رقم الغرفة مطلوب ويجب أن يكون عدداً صحيحاً صالحاً." });
  }

  // Room number changed — block the update entirely if another room already owns that number
  if (newRoomId !== oldRoomId && roomModel.getRoom(newRoomId)) {
    return res.status(400).json({ error: `لا يمكنك تغيير رقم الغرفة إلى (${newRoomId}) لأنه مستخدم بالفعل في غرفة أخرى.` });
  }

  const { fields, error } = parseRoomFields(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  if (newRoomId !== oldRoomId) {
    roomModel.renameRoom(oldRoomId, newRoomId, fields);
  } else {
    roomModel.updateRoom(oldRoomId, fields);
  }

  res.json({ success: true, room: { id: newRoomId, ...fields } });
}

// Delete a room (blocked if it has any booking history to preserve data integrity)
export function deleteRoom(req: Request, res: Response) {
  const { roomId } = req.body;
  const id = Number(roomId);

  const existing = roomModel.getRoom(id);
  if (!existing) {
    return res.status(404).json({ error: "الغرفة غير موجودة." });
  }

  if (roomModel.roomHasBookings(id)) {
    return res.status(400).json({ error: "لا يمكن حذف هذه الغرفة لوجود حجوزات (حالية أو سابقة) مرتبطة بها." });
  }

  roomModel.deleteRoom(id);

  res.json({ success: true });
}
