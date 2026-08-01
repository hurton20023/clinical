import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export const validateRequest = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        const validationErrors = (error as any).errors.map((err: any) => ({
          field: err.path.join('.'),
          message: err.message
        }));
        res.status(400).json({
          error: 'Erreur de validation',
          details: validationErrors
        });return;
      }
      res.status(400).json({ error: 'Erreur inattendue lors de la validation' });
    }
  };
};
