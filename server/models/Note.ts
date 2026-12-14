import mongoose, { Types } from 'mongoose';

export interface INote {
  user: Types.ObjectId;
  title: string;
  content: string;
}

const noteSchema = new mongoose.Schema<INote>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 150,
    },
    content: {
      type: String,
      default: '',
      maxlength: 50000,
    },
  },
  { timestamps: true }
);

const Note = mongoose.model<INote>('Note', noteSchema);

export default Note;
